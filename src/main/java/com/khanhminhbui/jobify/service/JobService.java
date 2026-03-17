package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.common.api.PageResponse;
import com.khanhminhbui.jobify.dto.job.req.CreateSkillRequest;
import com.khanhminhbui.jobify.dto.job.req.CreateUpdateJobRequest;
import com.khanhminhbui.jobify.dto.job.req.JobSearchRequest;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.job.res.SkillResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface JobService {

    // Job CRUD
    JobResponse createJob(UUID recruiterId, CreateUpdateJobRequest request);
    JobResponse getJobById(UUID jobId);
    JobResponse getJobBySlug(String slug);
    JobResponse updateJob(UUID recruiterId, UUID jobId, CreateUpdateJobRequest request);
    void deleteJob(UUID recruiterId, UUID jobId);

    // Status management
    JobResponse publishJob(UUID recruiterId, UUID jobId);
    JobResponse closeJob(UUID recruiterId, UUID jobId);

    // List
    List<JobResponse> getJobsByCompany(UUID companyId);
    List<JobResponse> getMyJobs(UUID recruiterId);

    // Skills
    SkillResponse createSkill(CreateSkillRequest request);
    List<SkillResponse> getAllSkills();
    List<SkillResponse> searchSkills(String keyword);

    PageResponse<JobResponse> searchJobs(JobSearchRequest request, Pageable pageable);
}