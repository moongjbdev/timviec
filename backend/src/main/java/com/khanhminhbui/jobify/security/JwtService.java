package com.khanhminhbui.jobify.security;

import com.khanhminhbui.jobify.config.JwtConfig;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.exception.custom.InvalidTokenException;
import com.nimbusds.jose.util.Base64;
import lombok.Getter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.time.Instant;
import java.util.UUID;

@Service
public class JwtService {

    private final JwtEncoder jwtEncoder;
    private final NimbusJwtDecoder jwtDecoder;

    @Getter
    @Value("${jwt.secret-key}")
    private String secretKey;

    @Getter
    @Value("${jwt.access-token-expiration}")
    private long accessTokenExpiration;

    @Getter
    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpiration;

    public JwtService(JwtEncoder jwtEncoder, @Value("${jwt.secret-key}") String secretKey) {
        this.jwtEncoder = jwtEncoder;
        SecretKey key = new SecretKeySpec(Base64.from(secretKey).decode(), "HmacSHA256");
        this.jwtDecoder = NimbusJwtDecoder
                .withSecretKey(key)
                .macAlgorithm(JwtConfig.JWT_ALGORITHM)
                .build();
    }

    // ======================== CREATE TOKENS ========================

    public String createAccessToken(CoreUser user) {
        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(accessTokenExpiration);

        String scope = "ROLE_" + user.getRole().name();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .id(UUID.randomUUID().toString())
                .issuer("jobify")
                .issuedAt(now)
                .expiresAt(expiry)
                .subject(user.getEmail())
                .claim("user_id", user.getId().toString())
                .claim("token_type", "access")
                .claim(JwtConfig.AUTHORITIES_CLAIM, scope)
                .build();

        JwsHeader header = JwsHeader.with(JwtConfig.JWT_ALGORITHM).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public String createRefreshToken(String email) {
        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(refreshTokenExpiration);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .id(UUID.randomUUID().toString()) // query nhanh hon
                .issuer("jobify")
                .issuedAt(now)
                .expiresAt(expiry)
                .subject(email)
                .claim("token_type", "refresh")
                .build();

        JwsHeader header = JwsHeader.with(JwtConfig.JWT_ALGORITHM).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    public String createVerificationToken(String email) {
        Instant now = Instant.now();
        Instant expiry = now.plusSeconds(3600); // 1 giờ

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("jobify")
                .issuedAt(now)
                .expiresAt(expiry)
                .subject(email)
                .claim("token_type", "verify_email")
                .build();

        JwsHeader header = JwsHeader.with(JwtConfig.JWT_ALGORITHM).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    // ======================== DECODE ========================

    public Jwt decodeRefreshToken(String token) {
        try {
            // Dùng lại decoder đã tạo sẵn -> Cực nhanh
            Jwt jwt = jwtDecoder.decode(token);

            if (!"refresh".equals(jwt.getClaim("token_type"))) {
                throw new InvalidTokenException("Invalid token type");
            }
            return jwt;
        } catch (JwtException e) {
            throw new InvalidTokenException("Invalid or expired refresh token");
        }
    }

    public Jwt decodeVerificationToken(String token) {
        try {
            Jwt jwt = jwtDecoder.decode(token); // ← Dùng cached decoder
            if (!"verify_email".equals(jwt.getClaim("token_type"))) {
                throw new InvalidTokenException("Invalid token type");
            }
            return jwt;
        } catch (JwtException e) {
            throw new InvalidTokenException("Invalid or expired verification token");
        }
    }

    public String getEmailFromToken(Jwt jwt) {
        return jwt.getSubject();
    }

    // ======================== HELPER ========================

    private SecretKey getSecretKey() {
        byte[] keyBytes = Base64.from(secretKey).decode();
        return new SecretKeySpec(keyBytes, 0, keyBytes.length, JwtConfig.JWT_ALGORITHM.getName());
    }
}