package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.api.PageResponse;
import com.khanhminhbui.jobify.common.enums.ExperienceLevel;
import com.khanhminhbui.jobify.common.enums.JobType;
import com.khanhminhbui.jobify.common.enums.RemoteType;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.common.validation.ValidationGroups;
import com.khanhminhbui.jobify.dto.job.req.CreateSkillRequest;
import com.khanhminhbui.jobify.dto.job.req.CreateUpdateJobRequest;
import com.khanhminhbui.jobify.dto.job.req.JobSearchRequest;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.job.res.SkillResponse;
import com.khanhminhbui.jobify.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;
    private final SecurityUtil securityUtil;

    // ==================== JOB CRUD ====================

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<JobResponse>> createJob(
            @Validated(ValidationGroups.OnCreate.class) @RequestBody CreateUpdateJobRequest request) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        JobResponse response = jobService.createJob(recruiterId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Job created", response));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<JobResponse>> getJobById(@PathVariable UUID id) {
        JobResponse response = jobService.getJobById(id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job retrieved", response));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<JobResponse>> getJobBySlug(@PathVariable String slug) {
        JobResponse response = jobService.getJobBySlug(slug);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job retrieved", response));
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<JobResponse>> updateJob(
            @PathVariable UUID id,
            @Validated(ValidationGroups.OnUpdate.class) @RequestBody CreateUpdateJobRequest request) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        JobResponse response = jobService.updateJob(recruiterId, id, request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job updated", response));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Void>> deleteJob(@PathVariable UUID id) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        jobService.deleteJob(recruiterId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job deleted", null));
    }

    // ==================== STATUS ====================

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<JobResponse>> publishJob(@PathVariable UUID id) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        JobResponse response = jobService.publishJob(recruiterId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job published", response));
    }

    @PostMapping("/{id}/close")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<JobResponse>> closeJob(@PathVariable UUID id) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        JobResponse response = jobService.closeJob(recruiterId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job closed", response));
    }

    // ==================== LIST ====================

    @GetMapping("/my")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getMyJobs() {
        UUID recruiterId = securityUtil.getCurrentUserId();
        List<JobResponse> response = jobService.getMyJobs(recruiterId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Jobs retrieved", response));
    }

    @GetMapping("/company/{companyId}")
    public ResponseEntity<ApiResponse<List<JobResponse>>> getJobsByCompany(@PathVariable UUID companyId) {
        List<JobResponse> response = jobService.getJobsByCompany(companyId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Jobs retrieved", response));
    }

    // ==================== SKILLS ====================

    @PostMapping("/skills")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<SkillResponse>> createSkill(
            @Valid @RequestBody CreateSkillRequest request) {
        SkillResponse response = jobService.createSkill(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Skill created", response));
    }

    @GetMapping("/skills")
    public ResponseEntity<ApiResponse<List<SkillResponse>>> getAllSkills() {
        List<SkillResponse> response = jobService.getAllSkills();
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Skills retrieved", response));
    }

    @GetMapping("/skills/search")
    public ResponseEntity<ApiResponse<List<SkillResponse>>> searchSkills(
            @RequestParam String keyword) {
        List<SkillResponse> response = jobService.searchSkills(keyword);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Skills retrieved", response));
    }

    // ================ SEARCH =====================

    /**
     * GET /api/v1/jobs/search
     * Public - Candidate search jobs
     */
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<PageResponse<JobResponse>>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) JobType jobType,
            @RequestParam(required = false) ExperienceLevel experienceLevel,
            @RequestParam(required = false) RemoteType remoteType,
            @RequestParam(required = false) BigDecimal salaryMin,
            @RequestParam(required = false) BigDecimal salaryMax,
            @RequestParam(required = false) List<UUID> skillIds,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        JobSearchRequest request = new JobSearchRequest();
        request.setKeyword(keyword);
        request.setLocation(location);
        request.setJobType(jobType);
        request.setExperienceLevel(experienceLevel);
        request.setRemoteType(remoteType);
        request.setSalaryMin(salaryMin);
        request.setSalaryMax(salaryMax);
        request.setSkillIds(skillIds);
        PageResponse<JobResponse> response = jobService.searchJobs(request, pageable);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Jobs retrieved", response));
    }
}