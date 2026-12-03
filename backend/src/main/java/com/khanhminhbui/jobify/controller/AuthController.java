package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.auth.req.LoginRequest;
import com.khanhminhbui.jobify.dto.auth.req.RefreshTokenRequest;
import com.khanhminhbui.jobify.dto.auth.req.RegisterRequest;
import com.khanhminhbui.jobify.dto.auth.res.LoginResponse;
import com.khanhminhbui.jobify.dto.auth.res.TokenResponse;
import com.khanhminhbui.jobify.service.impl.AuthServiceImpl;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthServiceImpl authService; // ← Dùng Impl vì cần gọi logoutWithAccessToken()
    private final SecurityUtil securityUtil;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<LoginResponse>> register(
            @Valid @RequestBody RegisterRequest request) {
        LoginResponse response = authService.register(request);
        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Registration successful", response));
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Login successful", response));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<TokenResponse>> refresh(
            @Valid @RequestBody RefreshTokenRequest request) {
        TokenResponse response = authService.refresh(request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Token refreshed", response));
    }

    /**
     * Logout 1 thiết bị.
     * @AuthenticationPrincipal Jwt jwt → Spring tự inject Access Token đã decode
     * → lấy jti (để blacklist) và expiresAt (để tính TTL).
     */
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody RefreshTokenRequest request) {

        if (jwt != null && jwt.getId() != null && jwt.getExpiresAt() != null) {
            authService.logoutWithAccessToken(jwt.getId(), jwt.getExpiresAt(), request);
        } else {
            authService.logout(request);
        }

        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Logout successful", null));
    }

    @PostMapping("/logout-all")
    public ResponseEntity<ApiResponse<Void>> logoutAll() {
        UUID userId = securityUtil.getCurrentUserId();
        authService.logoutAll(userId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Logged out from all devices", null));
    }
}
