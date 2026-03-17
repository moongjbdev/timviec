package com.khanhminhbui.jobify.service.impl;


import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import com.khanhminhbui.jobify.dto.auth.req.LoginRequest;
import com.khanhminhbui.jobify.dto.auth.req.RefreshTokenRequest;
import com.khanhminhbui.jobify.dto.auth.req.RegisterRequest;
import com.khanhminhbui.jobify.dto.auth.res.LoginResponse;
import com.khanhminhbui.jobify.dto.auth.res.TokenResponse;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.InvalidTokenException;
import com.khanhminhbui.jobify.mapper.AuthMapper;
import com.khanhminhbui.jobify.repository.CandidateUserRepository;
import com.khanhminhbui.jobify.repository.CoreUserRepository;
import com.khanhminhbui.jobify.repository.RecruiterUserRepository;
import com.khanhminhbui.jobify.security.JwtService;
import com.khanhminhbui.jobify.service.AuthService;
import com.khanhminhbui.jobify.service.RedisTokenService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RedisTokenService redisTokenService;
    private final CoreUserRepository coreUserRepository;
    private final CandidateUserRepository candidateUserRepository;
    private final RecruiterUserRepository recruiterUserRepository;
    private final AuthMapper authMapper;

    @Override
    @Transactional
    public LoginResponse register(RegisterRequest request) {
        if (coreUserRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already exists");
        }

        CoreUser user = new CoreUser();
        user.setEmail(request.getEmail());
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName());
        user.setRole(request.getRole());
        user.setStatus(UserStatus.ACTIVE);
        user = coreUserRepository.save(user);

        createRoleProfile(user, request.getRole());

        String accessToken = jwtService.createAccessToken(user);
        String refreshToken = jwtService.createRefreshToken(user.getEmail());

        // LƯU REFRESH TOKEN VÀO REDIS
        Jwt refreshJwt = jwtService.decodeRefreshToken(refreshToken);
        redisTokenService.saveRefreshToken(user.getId(), refreshJwt.getId(), user.getEmail());

        return authMapper.toLoginResponse(user, accessToken, refreshToken);
    }

    @Override
    @Transactional
    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );
        CoreUser user = coreUserRepository.findByEmail(request.getEmail())
                .orElseThrow();
        String accessToken = jwtService.createAccessToken(user);
        String refreshToken = jwtService.createRefreshToken(user.getEmail());
        //LƯU REFRESH TOKEN VÀO REDIS
        Jwt refreshJwt = jwtService.decodeRefreshToken(refreshToken);
        redisTokenService.saveRefreshToken(user.getId(), refreshJwt.getId(), user.getEmail());
        return authMapper.toLoginResponse(user, accessToken, refreshToken);
    }

    @Override
    public TokenResponse refresh(RefreshTokenRequest request) {
        Jwt jwt = jwtService.decodeRefreshToken(request.getRefreshToken());
        String tokenId = jwt.getId();
        String email = jwt.getSubject();
        CoreUser user = coreUserRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidTokenException("User not found"));

        // CHECK RT CÓ TỒN TẠI TRONG REDIS KHÔNG
        // Không tồn tại = token đã bị dùng rồi = ATTACK!
        if (!redisTokenService.refreshTokenExists(user.getId(), tokenId)) {
            redisTokenService.handleTokenReuse(user.getId());
            throw new InvalidTokenException("Refresh token has been revoked. All sessions terminated.");
        }

        // Check tokenValidAfter (từ Redis)
        Instant tokenIssuedAt = jwt.getIssuedAt();
        Instant tva = redisTokenService.getTokenValidAfter(user.getId());
        if (tva != null && tokenIssuedAt != null && tokenIssuedAt.isBefore(tva)) {
            throw new InvalidTokenException("Token is no longer valid");
        }

        // TOKEN ROTATION: xóa cũ, tạo mới
        redisTokenService.removeRefreshToken(user.getId(), tokenId);
        String newAccessToken = jwtService.createAccessToken(user);
        String newRefreshToken = jwtService.createRefreshToken(user.getEmail());
        Jwt newRefreshJwt = jwtService.decodeRefreshToken(newRefreshToken);
        redisTokenService.saveRefreshToken(user.getId(), newRefreshJwt.getId(), user.getEmail());
        return authMapper.toTokenResponse(newAccessToken, newRefreshToken);
    }

    @Override
    public void logout(RefreshTokenRequest request) {
        try {
            Jwt jwt = jwtService.decodeRefreshToken(request.getRefreshToken());
            String tokenId = jwt.getId();
            String email = jwt.getSubject();
            CoreUser user = coreUserRepository.findByEmail(email).orElse(null);
            if (user != null) {
                redisTokenService.removeRefreshToken(user.getId(), tokenId);
            }
        } catch (Exception e) {
            // Token không hợp lệ → bỏ qua
        }
    }
    /**
     * Logout kèm blacklist Access Token.
     * Gọi từ Controller khi lấy được AT từ SecurityContext.
     */
    public void logoutWithAccessToken(String accessTokenJti, Instant accessTokenExpiresAt,
                                      RefreshTokenRequest request) {
        // Bước 1: Blacklist Access Token ngay lập tức
        redisTokenService.blacklistAccessToken(accessTokenJti, accessTokenExpiresAt);
        // Bước 2: Xóa Refresh Token
        logout(request);
    }
    @Override
    public void logoutAll(UUID userId) {
        redisTokenService.removeAllRefreshTokens(userId);
        redisTokenService.setTokenValidAfter(userId, Instant.now());
    }
    // ==================== PRIVATE METHODS ====================
    private void createRoleProfile(CoreUser user, UserRole role) {
        switch (role) {
            case CANDIDATE -> {
                CandidateUser candidate = new CandidateUser();
                candidate.setCoreUser(user);
                candidateUserRepository.save(candidate);
            }
            case RECRUITER -> {
                RecruiterUser recruiter = new RecruiterUser();
                recruiter.setCoreUser(user);
                recruiterUserRepository.save(recruiter);
            }
        }
    }
}