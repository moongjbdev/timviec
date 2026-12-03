package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.config.MinioProperties;
import com.khanhminhbui.jobify.dto.user.req.ChangePasswordRequest;
import com.khanhminhbui.jobify.dto.user.req.UpdateUserRequest;
import com.khanhminhbui.jobify.dto.user.res.UserResponse;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.UserMapper;
import com.khanhminhbui.jobify.repository.CoreUserRepository;
import com.khanhminhbui.jobify.service.CoreUserService;
import com.khanhminhbui.jobify.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CoreUserServiceImpl implements CoreUserService {

    private final CoreUserRepository coreUserRepository;
    private final FileStorageService fileStorageService;
    private final MinioProperties minioProperties;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public UserResponse getMyInfo(UUID userId) {
        CoreUser user = coreUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return userMapper.toUserResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateProfile(UUID userId, UpdateUserRequest request) {
        CoreUser user = coreUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (request.getFullName() != null) {
            user.setFullName(request.getFullName());
        }
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone());
        }
        coreUserRepository.save(user);
        return userMapper.toUserResponse(user);
    }

    @Override
    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        CoreUser user = coreUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }
        // Check new password is different from current
        if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must be different from current password");
        }
        // Update password
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        coreUserRepository.save(user);
    }

    @Override
    @Transactional
    public String uploadAvatar(UUID userId, MultipartFile file) {
        CoreUser user = coreUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        // Validate file
        validateImageFile(file);
        // Xóa avatar cũ nếu có
        if (user.getAvatarUrl() != null && !user.getAvatarUrl().isEmpty()) {
            String oldPath = extractPathFromUrl(user.getAvatarUrl());
            if (oldPath != null) {
                fileStorageService.deletePublic(oldPath);
            }
        }
        // Generate filename
        String extension = getFileExtension(file.getOriginalFilename());
        String filename = "avatar_" + System.currentTimeMillis() + extension; // avatars/userId/avatar.jpg
        // Upload file
        String folder = "avatars/" + userId;
        String url = fileStorageService.uploadPublic(file, folder, filename);
        // Update database
        user.setAvatarUrl(url);
        coreUserRepository.save(user);
        return url;
    }

    // ----------------------------HELPER---------------------------

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp"
    );

    private void validateImageFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
            throw new BadRequestException("Only JPEG, PNG, GIF, WEBP images are allowed");
        }
        // Max 5MB for avatar
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BadRequestException("Avatar must be less than 5MB");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return ".jpg";
        }
        return filename.substring(filename.lastIndexOf("."));
    }

    private String extractPathFromUrl(String url) {
        // http://localhost:9000/jobify-public/avatars/userId/avatar.jpg
        // → avatars/userId/avatar.jpg
        try {
            String publicBucket = minioProperties.getPublicBucket();
            int index = url.indexOf(publicBucket + "/");
            if (index != -1) {
                return url.substring(index + publicBucket.length() + 1);
            }
        } catch (Exception e) {
            // ignore
        }
        return null;
    }

}
