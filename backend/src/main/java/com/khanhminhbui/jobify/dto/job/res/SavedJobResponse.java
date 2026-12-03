package com.khanhminhbui.jobify.dto.job.res;

import com.khanhminhbui.jobify.common.enums.ExperienceLevel;
import com.khanhminhbui.jobify.common.enums.JobType;
import com.khanhminhbui.jobify.common.enums.RemoteType;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Getter
@Setter
public class SavedJobResponse {
    private UUID savedJobId;
    private Instant savedAt;

    // Job info
    private UUID jobId;
    private String jobTitle;
    private String jobSlug;
    private String location;
    private JobType jobType;
    private ExperienceLevel experienceLevel;
    private RemoteType remoteType;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private String salaryCurrency;
    private Instant deadline;

    // Company info
    private UUID companyId;
    private String companyName;
    private String companyLogo;
}