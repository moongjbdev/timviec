package com.khanhminhbui.jobify.dto.job.req;

import com.khanhminhbui.jobify.common.enums.ExperienceLevel;
import com.khanhminhbui.jobify.common.enums.JobType;
import com.khanhminhbui.jobify.common.enums.RemoteType;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class JobSearchRequest {
    private String keyword;
    private String location;
    private JobType jobType;
    private ExperienceLevel experienceLevel;
    private RemoteType remoteType;
    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private List<UUID> skillIds;
}