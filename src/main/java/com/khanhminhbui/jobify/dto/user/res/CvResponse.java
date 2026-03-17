package com.khanhminhbui.jobify.dto.user.res;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
public class CvResponse {
    private UUID id;
    private String originalName;
    private String filePath;
    private Long fileSize;
    private String contentType;
    private Boolean isPrimary;
    private Instant createdAt;
}