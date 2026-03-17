package com.khanhminhbui.jobify.entity.json;

import com.khanhminhbui.jobify.common.enums.DocumentType;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
public class DocumentChange implements Serializable {
    private ChangeAction action;  // ADD, DELETE, KEEP

    // Cho ADD
    private DocumentType documentType;  // BUSINESS_LICENSE, TAX_CODE, etc.
    private String tempFilePath;
    private String originalName;

    private Long fileSize;
    private String contentType;

    // Cho DELETE/KEEP
    private UUID existingDocumentId;

    public enum ChangeAction {
        ADD, DELETE, KEEP
    }
}