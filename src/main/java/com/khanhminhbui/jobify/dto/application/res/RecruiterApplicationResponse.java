// RecruiterApplicationResponse.java
// Dùng cho màn hình "Quản lý ứng viên" của Recruiter.
package com.khanhminhbui.jobify.dto.application.res;

import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
public class RecruiterApplicationResponse {
    // Hiển thị List Job của company
    private UUID id;
    private UUID jobId;
    private String jobTitle;

    // Candidate info
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String candidatePhone;
    private String candidateAvatar;
    private String candidateHeadline;

    // Application info
    private String contactEmail;
    private String cvUrl;
    private String coverLetter;
    private ApplicationStatus status;
    private String recruiterNotes;
    private LocalDateTime appliedAt;
}