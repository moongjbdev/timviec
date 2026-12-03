package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/test")
@RequiredArgsConstructor
public class TestController {

    private final SecurityUtil securityUtil;

    // ==================== PUBLIC (không cần auth) ====================

    @GetMapping("/public")
    public ResponseEntity<ApiResponse<String>> publicEndpoint() {
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Public endpoint - No auth required", "Hello Public!"));
    }

    // ==================== AUTHENTICATED (cần login) ====================

    @GetMapping("/protected")
    public ResponseEntity<ApiResponse<Map<String, Object>>> protectedEndpoint() {
        UUID userId = securityUtil.getCurrentUserId();
        String email = securityUtil.getCurrentUserEmail();

        Map<String, Object> data = new HashMap<>();
        data.put("message", "You are authenticated!");
        data.put("userId", userId);
        data.put("email", email);

        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Protected endpoint", data));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Jwt jwt = (Jwt) auth.getPrincipal();

        Map<String, Object> data = new HashMap<>();
        data.put("userId", jwt.getClaim("user_id"));
        data.put("email", jwt.getSubject());
        data.put("role", jwt.getClaim("scope"));
        data.put("tokenType", jwt.getClaim("token_type"));
        data.put("issuedAt", jwt.getIssuedAt());
        data.put("expiresAt", jwt.getExpiresAt());

        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Current user info from JWT", data));
    }

    // ==================== ROLE-BASED (cần role cụ thể) ====================

    @GetMapping("/candidate-only")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<String>> candidateOnly() {
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Candidate endpoint", "Hello Candidate!"));
    }

    @GetMapping("/recruiter-only")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<String>> recruiterOnly() {
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Recruiter endpoint", "Hello Recruiter!"));
    }

    @GetMapping("/admin-only")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> adminOnly() {
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Admin endpoint", "Hello Admin!"));
    }
}