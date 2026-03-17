// CreateJobRequest.java
package com.khanhminhbui.jobify.dto.job.req;

import com.khanhminhbui.jobify.common.enums.ExperienceLevel;
import com.khanhminhbui.jobify.common.enums.JobType;
import com.khanhminhbui.jobify.common.enums.RemoteType;
import com.khanhminhbui.jobify.common.enums.valid.EnumPattern;
import com.khanhminhbui.jobify.common.validation.ValidationGroups.OnCreate;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
// Recruiter đăng tin tuyển dụng mới.

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
public class CreateUpdateJobRequest {
    @NotBlank(message = "Title is required")
    @Size(max = 255, message = "Title must not exceed 255 characters")
    private String title;

    private String description;
    private String requirements;
    private String responsibilities;
    private String benefits;

    @NotNull(message = "Job type is required", groups = OnCreate.class)
    @EnumPattern(name = "Job Type", regexp = "FULL_TIME|PART_TIME|CONTRACT|FREELANCE|INTERNSHIP")
    private JobType jobType;

    @NotNull(message = "Experience level is required", groups = OnCreate.class)
    @EnumPattern(name = "Experience Level", regexp = "INTERN|FRESHER|JUNIOR|MIDDLE|SENIOR|LEAD|MANAGER")
    private ExperienceLevel experienceLevel;

    @NotNull(message = "Remote type is required", groups = OnCreate.class)
    @EnumPattern(name = "Remote Type", regexp = "ONSITE|HYBRID|REMOTE")
    private RemoteType remoteType;

    private BigDecimal salaryMin;
    private BigDecimal salaryMax;
    private String salaryCurrency = "VND";

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    @Future(message = "Deadline must be in the future")
    private Instant deadline;

    @Valid
    private List<JobSkillRequest> skills;
}