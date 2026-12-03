package com.khanhminhbui.jobify.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {

    /**
     * Upload file vào public bucket
     * @return Public URL trực tiếp
     */
    String uploadPublic(MultipartFile file, String folder, String filename);

    /**
     * Upload file vào private bucket
     * @return Object path (không phải URL)
     */
    String uploadPrivate(MultipartFile file, String folder, String filename);

    /**
     * Tạo signed URL để download file private
     */
    String getSignedUrl(String objectPath, int expiryMinutes);

    /**
     * Xóa file public
     */
    void deletePublic(String objectPath);

    /**
     * Xóa file private
     */
    void deletePrivate(String objectPath);
}