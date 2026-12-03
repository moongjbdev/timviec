package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;

    /**
     * Test upload file public (avatar, logo, etc.)
     */
    @PostMapping(value = "/upload/public", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadPublic(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "test") String folder
    ) {
        // Generate unique filename
        String originalName = file.getOriginalFilename();
        String extension = originalName != null && originalName.contains(".")
                ? originalName.substring(originalName.lastIndexOf("."))
                : "";
        String filename = UUID.randomUUID() + extension;

        String url = fileStorageService.uploadPublic(file, folder, filename);

        Map<String, String> result = new HashMap<>();
        result.put("url", url);
        result.put("filename", filename);

        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "File uploaded", result));
    }

    /**
     * Test upload file private (CV, documents)
     */
    @PostMapping(value = "/upload/private", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadPrivate(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "folder", defaultValue = "test") String folder
    ) {
        String originalName = file.getOriginalFilename();
        String extension = originalName != null && originalName.contains(".")
                ? originalName.substring(originalName.lastIndexOf("."))
                : "";
        String filename = UUID.randomUUID() + extension;

        String path = fileStorageService.uploadPrivate(file, folder, filename);

        // Tạo signed URL để download (valid 15 phút)
        String signedUrl = fileStorageService.getSignedUrl(path, 15);

        Map<String, String> result = new HashMap<>();
        result.put("path", path);
        result.put("downloadUrl", signedUrl);

        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "File uploaded", result));
    }

    /**
     * Lấy signed URL để download file private
     */
    @GetMapping("/download")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<Map<String, String>>> getDownloadUrl(
            @RequestParam("path") String path,
            @RequestParam(value = "expiry", defaultValue = "15") int expiryMinutes
    ) {
        String signedUrl = fileStorageService.getSignedUrl(path, expiryMinutes);

        Map<String, String> result = new HashMap<>();
        result.put("downloadUrl", signedUrl);

        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Download URL generated", result));
    }
}