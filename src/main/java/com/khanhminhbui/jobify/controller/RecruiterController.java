package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.user.req.UpdateRecruiterProfileRequest;
import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;
import com.khanhminhbui.jobify.service.RecruiterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/recruiters")
@RequiredArgsConstructor
public class RecruiterController {

    private final RecruiterService recruiterService;
    private final SecurityUtil securityUtil;

    /**
     * GET /api/v1/recruiters/me
     * Recruiter xem profile của mình
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<RecruiterProfileResponse>> getMyProfile() {
        UUID userId = securityUtil.getCurrentUserId();
        RecruiterProfileResponse response = recruiterService.getMyProfile(userId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Profile retrieved", response));
    }

    /**
     * PUT /api/v1/recruiters/me
     * Recruiter update profile
     */
    @PutMapping("/me")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<RecruiterProfileResponse>> updateProfile(
            @Valid @RequestBody UpdateRecruiterProfileRequest request
    ) {
        UUID userId = securityUtil.getCurrentUserId();
        RecruiterProfileResponse response = recruiterService.updateProfile(userId, request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Profile updated", response));
    }

    /**
     * GET /api/v1/recruiters/{id}
     * Xem profile của recruiter khác (public)
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('CANDIDATE') or hasRole('RECRUITER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<RecruiterProfileResponse>> getPublicProfile(
            @PathVariable UUID id
    ) {
        RecruiterProfileResponse response = recruiterService.getPublicProfile(id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Profile retrieved", response));
    }
}