// JobResponse.java - Full response cho listing
package com.khanhminhbui.jobify.dto.job.res;

import com.khanhminhbui.jobify.common.enums.*;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class JobResponse {
    private UUID id;
    private String title;
    private String slug;
    private String description;
    private String requirements;
    private String responsibilities;
    private String benefits;

    private JobType jobType;
    private ExperienceLevel experienceLevel;
    private RemoteType remoteType;
    private JobStatus status;

    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private String salaryCurrency;

    private String location;
    private LocalDateTime deadline;

    private Integer viewsCount;
    private Integer applicationsCount;

    // Company info
    private UUID companyId;
    private String companyName;
    private String companyLogo;

    private List<SkillResponse> skills;

    private LocalDateTime createdAt;
}