package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.user.req.ChangePasswordRequest;
import com.khanhminhbui.jobify.dto.user.req.UpdateUserRequest;
import com.khanhminhbui.jobify.dto.user.res.UserResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

public interface CoreUserService {
    String uploadAvatar(UUID userId, MultipartFile file);

    UserResponse getMyInfo(UUID userId);

    UserResponse updateProfile(UUID userId, UpdateUserRequest request);

    void changePassword(UUID userId, ChangePasswordRequest request);
}
