package com.khanhminhbui.jobify.mapper;

import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.job.res.SkillResponse;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.entity.Job.JobSkill;
import com.khanhminhbui.jobify.entity.Job.Skill;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class JobMapper {

    public JobResponse toJobResponse(Job job) {
        JobResponse response = new JobResponse();
        response.setId(job.getId());
        response.setTitle(job.getTitle());
        response.setSlug(job.getSlug());
        response.setDescription(job.getDescription());
        response.setRequirements(job.getRequirements());
        response.setResponsibilities(job.getResponsibilities());
        response.setBenefits(job.getBenefits());

        response.setJobType(job.getJobType());
        response.setExperienceLevel(job.getExperienceLevel());
        response.setRemoteType(job.getRemoteType());
        response.setStatus(job.getStatus());

        response.setSalaryMin(job.getSalaryMin());
        response.setSalaryMax(job.getSalaryMax());
        response.setSalaryCurrency(job.getSalaryCurrency());

        response.setLocation(job.getLocation());

        // Convert Instant to LocalDateTime
        if (job.getDeadline() != null) {
            response.setDeadline(LocalDateTime.ofInstant(job.getDeadline(), ZoneId.systemDefault()));
        }

        response.setViewsCount(job.getViewsCount());
        response.setApplicationsCount(job.getApplicationsCount());

        // Company info
        if (job.getCompany() != null) {
            response.setCompanyId(job.getCompany().getId());
            response.setCompanyName(job.getCompany().getName());
            response.setCompanyLogo(job.getCompany().getLogoUrl());
        }

        // Skills
        if (job.getJobSkills() != null) {
            List<SkillResponse> skills = job.getJobSkills().stream()
                    .map(this::toSkillResponse)
                    .collect(Collectors.toList());
            response.setSkills(skills);
        }

        // CreatedAt
        if (job.getCreatedAt() != null) {
            response.setCreatedAt(LocalDateTime.ofInstant(job.getCreatedAt(), ZoneId.systemDefault()));
        }

        return response;
    }

    public SkillResponse toSkillResponse(JobSkill jobSkill) {
        SkillResponse response = new SkillResponse();
        response.setId(jobSkill.getSkill().getId());
        response.setName(jobSkill.getSkill().getName());
        return response;
    }

    public SkillResponse toSkillResponse(Skill skill) {
        SkillResponse response = new SkillResponse();
        response.setId(skill.getId());
        response.setName(skill.getName());
        return response;
    }
}