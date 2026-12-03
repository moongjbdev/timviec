// CandidateProfileResponse.java
// Hiển thị hồ sơ đầy đủ cho Ứng viên (hoặc Recruiter xem hồ sơ ứng viên)
//JOIN với candidate_users để lấy bio, level, links...
//JOIN với candidate_skills & skills để lấy danh sách kỹ năng.
package com.khanhminhbui.jobify.dto.user.res;

import com.khanhminhbui.jobify.common.enums.AvailabilityStatus;
import com.khanhminhbui.jobify.common.enums.ExperienceLevel;
import com.khanhminhbui.jobify.dto.job.res.SkillResponse;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
public class CandidateProfileResponse {
    private UUID userId;
    private String email;
    private String fullName;
    private String phone;
    private String avatarUrl;

    private String headline;
    private String bio;
    private Integer yearsOfExperience;
    private ExperienceLevel currentLevel;
    private String location;
    private AvailabilityStatus availabilityStatus;

    private String linkedinUrl;
    private String githubUrl;
    private String portfolioUrl;

    private List<SkillResponse> skills;
}