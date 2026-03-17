package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.user.req.ChangePasswordRequest;
import com.khanhminhbui.jobify.dto.user.req.UpdateUserRequest;
import com.khanhminhbui.jobify.dto.user.res.UserResponse;
import com.khanhminhbui.jobify.service.CoreUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController {

    private final CoreUserService coreUserService;
    private final SecurityUtil securityUtil;

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<UserResponse>> getMyInfo() {
        UUID userId = securityUtil.getCurrentUserId();
        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Success",
                coreUserService.getMyInfo(userId)
        ));
    }

    @PutMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<UserResponse>> updateProfile(
            @Valid @RequestBody UpdateUserRequest request
    ) {
        UUID userId = securityUtil.getCurrentUserId();
        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Profile updated successfully",
                coreUserService.updateProfile(userId, request)
        ));
    }

    @PutMapping("/me/password")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request
    ) {
        UUID userId = securityUtil.getCurrentUserId();
        coreUserService.changePassword(userId, request);
        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Password changed successfully",
                null
        ));
    }

    /**
     * PUT /api/v1/users/me/avatar
     * Upload avatar cho user hiện tại
     */
    @PutMapping(value = "/me/avatar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadAvatar(
            @RequestParam("file") MultipartFile file
    ) {
        UUID userId = securityUtil.getCurrentUserId();
        String avatarUrl = coreUserService.uploadAvatar(userId, file);

        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Avatar uploaded successfully",
                Map.of("avatarUrl", avatarUrl)
        ));
    }
}