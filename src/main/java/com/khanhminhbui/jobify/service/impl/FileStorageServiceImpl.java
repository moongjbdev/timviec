package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.config.MinioProperties;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.service.FileStorageService;
import io.minio.*;
import io.minio.http.Method;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileStorageServiceImpl implements FileStorageService {

    private final MinioClient minioClient;
    private final MinioProperties minioProperties;

    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
    private static final long MAX_DOC_SIZE = 50 * 1024 * 1024; // 50MB

    private static final List<String> ALLOWED_IMAGE_TYPES = Arrays.asList(
            "image/jpeg", "image/png", "image/gif", "image/webp");

    private static final List<String> ALLOWED_DOC_TYPES = Arrays.asList(
            "application/pdf");

    @jakarta.annotation.PostConstruct
    public void initBuckets() {
        createBucketIfNotExists(minioProperties.getPublicBucket(), true);
        createBucketIfNotExists(minioProperties.getPrivateBucket(), false);
    }

    private void createBucketIfNotExists(String bucketName, boolean isPublic) {
        try {
            boolean exists = minioClient.bucketExists(
                    BucketExistsArgs.builder().bucket(bucketName).build());
            if (!exists) {
                minioClient.makeBucket(
                        MakeBucketArgs.builder().bucket(bucketName).build());
                log.info("Created bucket: {}", bucketName);

                // Set public policy for public bucket
                if (isPublic) {
                    String policy = """
                            {
                                "Version": "2012-10-17",
                                "Statement": [
                                    {
                                        "Effect": "Allow",
                                        "Principal": "*",
                                        "Action": ["s3:GetObject"],
                                        "Resource": ["arn:aws:s3:::%s/*"]
                                    }
                                ]
                            }
                            """.formatted(bucketName);
                    minioClient.setBucketPolicy(
                            SetBucketPolicyArgs.builder()
                                    .bucket(bucketName)
                                    .config(policy)
                                    .build());
                    log.info("Set public read policy for bucket: {}", bucketName);
                }
            } else {
                log.info("Bucket already exists: {}", bucketName);
            }
        } catch (Exception e) {
            log.error("Failed to initialize bucket: {}", bucketName, e);
            throw new RuntimeException("Failed to initialize MinIO bucket: " + bucketName, e);
        }
    }

    @Override
    public String uploadPublic(MultipartFile file, String folder, String filename) {
        validateFile(file, ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE, "Image");
        String objectName = folder + "/" + filename;
        try (InputStream inputStream = file.getInputStream()) {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(minioProperties.getPublicBucket())
                            .object(objectName)
                            .stream(inputStream, file.getSize(), -1)
                            .contentType(file.getContentType())
                            .build());

            String hostUrl = minioProperties.getEndpoint().replace("minio", "localhost");
            // Trả về public URL
            return hostUrl + "/" + minioProperties.getPublicBucket() + "/" + objectName;

        } catch (Exception e) {
            log.error("Failed to upload file to public bucket", e);
            throw new BadRequestException("Failed to upload file: " + e.getMessage());
        }
    }

    @Override
    public String uploadPrivate(MultipartFile file, String folder, String filename) {
        validateFile(file, ALLOWED_DOC_TYPES, MAX_DOC_SIZE, "Document");
        String objectName = folder + "/" + filename;

        try (InputStream inputStream = file.getInputStream()) {
            minioClient.putObject(
                    PutObjectArgs.builder()
                            .bucket(minioProperties.getPrivateBucket())
                            .object(objectName)
                            .stream(inputStream, file.getSize(), -1)
                            .contentType(file.getContentType())
                            .build());

            // Trả về path, KHÔNG phải URL
            return objectName;

        } catch (Exception e) {
            log.error("Failed to upload file to private bucket", e);
            throw new BadRequestException("Failed to upload file: " + e.getMessage());
        }
    }

    @Override
    public String getSignedUrl(String objectPath, int expiryMinutes) {
        try {
            return minioClient.getPresignedObjectUrl(
                    GetPresignedObjectUrlArgs.builder()
                            .bucket(minioProperties.getPrivateBucket())
                            .object(objectPath)
                            .method(Method.GET)
                            .expiry(expiryMinutes, TimeUnit.MINUTES)
                            .build());
        } catch (Exception e) {
            log.error("Failed to generate signed URL", e);
            throw new BadRequestException("Failed to generate download URL");
        }
    }

    @Override
    public void deletePublic(String objectPath) {
        delete(minioProperties.getPublicBucket(), objectPath);
    }

    @Override
    public void deletePrivate(String objectPath) {
        delete(minioProperties.getPrivateBucket(), objectPath);
    }

    private void delete(String bucket, String objectPath) {
        try {
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucket)
                            .object(objectPath)
                            .build());
        } catch (Exception e) {
            log.error("Failed to delete file: {}", objectPath, e);
        }
    }

    // ==================== PRIVATE HELPER ====================

    /**
     * Hàm check chung cho mọi loại file
     */
    private void validateFile(MultipartFile file, List<String> allowedTypes, long maxSize, String fileTypeLabel) {
        // 1. Check rỗng
        if (file == null || file.isEmpty()) {
            throw new BadRequestException(fileTypeLabel + " cannot be empty");
        }

        // 2. Check kích thước
        if (file.getSize() > maxSize) {
            long sizeInMB = maxSize / (1024 * 1024);
            throw new BadRequestException(fileTypeLabel + " size exceeds the limit of " + sizeInMB + "MB");
        }

        // 3. Check định dạng (MIME Type)
        String contentType = file.getContentType();
        if (contentType == null || !allowedTypes.contains(contentType)) {
            throw new BadRequestException("Invalid " + fileTypeLabel + " format. Allowed: " + allowedTypes);
        }

        // 4. (Optional) Check thêm đuôi mở rộng để chắc chắn
        String filename = file.getOriginalFilename();
        if (!hasValidExtension(filename, allowedTypes)) {
            throw new BadRequestException("Invalid file extension");
        }
    }

    private boolean hasValidExtension(String filename, List<String> allowedTypes) {
        if (!StringUtils.hasText(filename))
            return false;
        String lowerCaseName = filename.toLowerCase();

        // Logic map MIME type sang Extension cơ bản
        if (allowedTypes.contains("application/pdf") && lowerCaseName.endsWith(".pdf"))
            return true;
        if (allowedTypes.contains("image/jpeg") && (lowerCaseName.endsWith(".jpg") || lowerCaseName.endsWith(".jpeg")))
            return true;
        if (allowedTypes.contains("image/png") && lowerCaseName.endsWith(".png"))
            return true;
        if (allowedTypes.contains("image/gif") && lowerCaseName.endsWith(".gif"))
            return true;
        if (allowedTypes.contains("image/webp") && lowerCaseName.endsWith(".webp"))
            return true;

        return false;
    }
}