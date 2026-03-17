package com.khanhminhbui.jobify.dto.company.req;


import com.khanhminhbui.jobify.common.enums.RequestStatus;
import com.khanhminhbui.jobify.common.enums.valid.EnumPattern;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyProcessJoinRequestRequest {
    @NotNull(message = "Status is required")
    @EnumPattern(name = "Request Status", regexp = "APPROVED|REJECTED", message = "Status must be APPROVED or REJECTED")
    private RequestStatus status; // APPROVED or REJECTED

    private String rejectionReason; // Required if REJECTED
}