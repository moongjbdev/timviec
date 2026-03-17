// UploadDocumentResponse.java - Response cho cả 2 case
package com.khanhminhbui.jobify.dto.company.res;

import com.khanhminhbui.jobify.common.enums.DocumentType;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
@Builder
public class CompanyUploadDocumentResponse {
    private UUID documentId;       // Có khi PENDING (đã lưu vào DB)
    private String tempFilePath;   // Có khi ACTIVE (lưu temp)
    private DocumentType documentType;
    private String originalName;
    private Long fileSize;
    private String message;
}