// UpdateCandidateProfileRequest.java - CÓ VALIDATION
// Ứng viên cập nhật hồ sơ cá nhân.
// Update bảng core_users (fullName, phone, avatar).
// Update bảng candidate_users (bio, linkedin, level...).
// Logic Skill: Xóa các candidate_skills cũ và Insert các candidate_skills mới dựa trên list skillIds gửi lên.
package com.khanhminhbui.jobify.dto.user.req;

import com.khanhminhbui.jobify.common.enums.AvailabilityStatus;
import com.khanhminhbui.jobify.common.enums.ExperienceLevel;
import com.khanhminhbui.jobify.common.enums.valid.EnumPattern;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.validator.constraints.URL;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class UpdateCandidateProfileRequest {
    @Size(max = 255, message = "Headline must not exceed 255 characters")
    private String headline;

    private String bio;

    @Min(value = 0, message = "Years of experience must be >= 0")
    private Integer yearsOfExperience;

    @EnumPattern(name = "Experience Level", regexp = "INTERN|FRESHER|JUNIOR|MIDDLE|SENIOR|LEAD|MANAGER")
    private ExperienceLevel currentLevel;

    @Size(max = 255, message = "Location must not exceed 255 characters")
    private String location;

    @EnumPattern(name = "Availability Status", regexp = "ACTIVELY_LOOKING|OPEN_TO_OFFERS|NOT_LOOKING")
    private AvailabilityStatus availabilityStatus;

    @URL(message = "Invalid LinkedIn URL")
    private String linkedinUrl;

    @URL(message = "Invalid GitHub URL")
    private String githubUrl;

    @URL(message = "Invalid Portfolio URL")
    private String portfolioUrl;

    private List<UUID> skillIds;
}