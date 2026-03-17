// UpdateRequestResponse.java
package com.khanhminhbui.jobify.dto.company.res;

import com.khanhminhbui.jobify.common.enums.RequestStatus;
import com.khanhminhbui.jobify.entity.json.CompanyInfoChanges;
import com.khanhminhbui.jobify.entity.json.DocumentChange;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class CompanyUpdateRequestResponse {
    private UUID id;
    private UUID companyId;
    private String companyName;
    private UUID requesterId;
    private String requesterName;

    private CompanyInfoChanges infoChanges;
    private List<DocumentChange> documentChanges;

    private RequestStatus status;
    private String adminNote;
    private Instant createdAt;
    private Instant processedAt;
}