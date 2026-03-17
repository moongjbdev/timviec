package com.khanhminhbui.jobify.dto.company.res;

import com.khanhminhbui.jobify.common.enums.RequestStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class CompanyJoinRequestResponse {
    private UUID id;
    private UUID companyId;
    private String companyName;
    private UUID recruiterId;
    private String recruiterName;
    private String recruiterEmail;
    private String message;
    private RequestStatus status;
    private String rejectionReason;
    private Instant requestedAt;
}