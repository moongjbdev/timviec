package com.khanhminhbui.jobify.dto.company.res;

import com.khanhminhbui.jobify.common.enums.DocumentType;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class CompanyDocumentResponse {
    private UUID id;
    private DocumentType documentType;
    private String originalName;
    private String filePath;
    private Long fileSize;
    private String adminNote;
    private String downloadUrl;
    private String contentType;
    private Instant createdAt;
}