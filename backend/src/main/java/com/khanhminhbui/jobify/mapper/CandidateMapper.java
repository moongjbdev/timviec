package com.khanhminhbui.jobify.mapper;


import com.khanhminhbui.jobify.dto.job.res.SkillResponse;
import com.khanhminhbui.jobify.dto.user.res.CandidateProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.CvResponse;
import com.khanhminhbui.jobify.entity.Application.CandidateCv;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.Job.CandidateSkill;
import com.khanhminhbui.jobify.entity.Job.Skill;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class CandidateMapper {

    /**
     * Map CandidateUser + CoreUser + Skills → CandidateProfileResponse
     */
    public CandidateProfileResponse toCandidateProfileResponse(
            CandidateUser candidate,
            List<CandidateSkill> candidateSkills
    ) {
        CoreUser user = candidate.getCoreUser();

        CandidateProfileResponse response = new CandidateProfileResponse();

        // Từ CoreUser
        response.setUserId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setPhone(user.getPhone());
        response.setAvatarUrl(user.getAvatarUrl());

        // Từ CandidateUser
        response.setHeadline(candidate.getHeadline());
        response.setBio(candidate.getBio());
        response.setYearsOfExperience(candidate.getYearsOfExperience());
        response.setCurrentLevel(candidate.getCurrentLevel());
        response.setLocation(candidate.getLocation());
        response.setAvailabilityStatus(candidate.getAvailabilityStatus());
        response.setLinkedinUrl(candidate.getLinkedinUrl());
        response.setGithubUrl(candidate.getGithubUrl());
        response.setPortfolioUrl(candidate.getPortfolioUrl());

        // Map skills
        List<SkillResponse> skills = candidateSkills.stream()
                .map(cs -> toSkillResponse(cs.getSkill()))
                .collect(Collectors.toList());
        response.setSkills(skills);

        return response;
    }

    private SkillResponse toSkillResponse(Skill skill) {
        SkillResponse response = new SkillResponse();
        response.setId(skill.getId());
        response.setName(skill.getName());
        // response.setIconUrl(skill.getIconUrl()); // nếu có
        return response;
    }

    // Thêm vào CandidateMapper.java

    public CvResponse toCvResponse(CandidateCv cv) {
        CvResponse response = new CvResponse();
        response.setId(cv.getId());
        response.setOriginalName(cv.getOriginalName());
        response.setFilePath(cv.getFilePath());
        response.setFileSize(cv.getFileSize());
        response.setContentType(cv.getContentType());
        response.setIsPrimary(cv.getIsPrimary());
        response.setCreatedAt(cv.getCreatedAt());
        return response;
    }

    public List<CvResponse> toCvResponseList(List<CandidateCv> cvs) {
        return cvs.stream().map(this::toCvResponse).collect(Collectors.toList());
    }
}