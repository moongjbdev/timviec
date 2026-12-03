package com.khanhminhbui.jobify.dto.application.res;

import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import com.khanhminhbui.jobify.common.enums.JobType;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
public class ApplicationResponse {
    private UUID id;

    // Job info (subset)
    private UUID jobId;
    private String jobTitle;
    private String companyName;
    private String companyLogo;
    private String jobLocation;
    private String jobSlug;
    private JobType jobType;

    // Candidate info (subset) - cho Recruiter xem
    private UUID candidateId;
    private String candidateName;
    private String candidateEmail;
    private String candidateAvatar;

    // CV info
    private UUID cvId;
    private String cvOriginalName;
    private String cvFilePath;

    private String contactEmail;
    private String coverLetter;
    private ApplicationStatus status;
    private String recruiterNotes;
    private Instant appliedAt;
}