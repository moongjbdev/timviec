// CandidateApplicationResponse.java
// Dùng cho màn hình "Việc làm đã ứng tuyển" của Candidate.
package com.khanhminhbui.jobify.dto.application.res;

import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class CandidateApplicationResponse {
    private UUID id;
    private UUID jobId;
    private String jobTitle;
    private String companyName;
    private String companyLogo;
    private ApplicationStatus status;
    private LocalDateTime appliedAt;
}