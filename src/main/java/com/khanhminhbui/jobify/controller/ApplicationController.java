package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.application.req.ApplyJobRequest;
import com.khanhminhbui.jobify.dto.application.req.UpdateApplicationStatusRequest;
import com.khanhminhbui.jobify.dto.application.res.ApplicationResponse;
import com.khanhminhbui.jobify.service.ApplicationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
public class ApplicationController {

    private final ApplicationService applicationService;
    private final SecurityUtil securityUtil;

    // ==================== CANDIDATE ENDPOINTS ====================

    /**
     * POST /api/v1/applications/jobs/{jobId}/apply
     * Candidate ứng tuyển job
     */
    @PostMapping("/jobs/{jobId}/apply")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<ApplicationResponse>> applyJob(
            @PathVariable UUID jobId,
            @Valid @RequestBody ApplyJobRequest request) {
        UUID candidateId = securityUtil.getCurrentUserId();
        ApplicationResponse response = applicationService.applyJob(candidateId, jobId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Application submitted", response));
    }

    /**
     * GET /api/v1/applications/my
     * Candidate xem danh sách applications của mình
     */
    @GetMapping("/my")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getMyApplications() {
        UUID candidateId = securityUtil.getCurrentUserId();
        List<ApplicationResponse> response = applicationService.getMyApplications(candidateId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Applications retrieved", response));
    }

    /**
     * GET /api/v1/applications/{id}
     * Candidate xem chi tiết application
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getApplicationDetail(@PathVariable UUID id) {
        UUID candidateId = securityUtil.getCurrentUserId();
        ApplicationResponse response = applicationService.getApplicationDetail(candidateId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Application retrieved", response));
    }

    /**
     * DELETE /api/v1/applications/{id}
     * Candidate rút đơn ứng tuyển
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Void>> withdrawApplication(@PathVariable UUID id) {
        UUID candidateId = securityUtil.getCurrentUserId();
        applicationService.withdrawApplication(candidateId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Application withdrawn", null));
    }

    /**
     * GET /api/v1/applications/jobs/{jobId}/check
     * Check if candidate applied for a job
     */
    @GetMapping("/jobs/{jobId}/check")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Boolean>> checkApplied(@PathVariable UUID jobId) {
        UUID candidateId = securityUtil.getCurrentUserId();
        boolean applied = applicationService.checkApplied(candidateId, jobId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Check completed", applied));
    }

    // ==================== RECRUITER ENDPOINTS ====================

    /**
     * GET /api/v1/applications/jobs/{jobId}
     * Recruiter xem applications của 1 job
     */
    @GetMapping("/jobs/{jobId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsByJob(@PathVariable UUID jobId) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        List<ApplicationResponse> response = applicationService.getApplicationsByJob(recruiterId, jobId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Applications retrieved", response));
    }

    /**
     * GET /api/v1/applications/company
     * Recruiter xem tất cả applications của company
     */
    @GetMapping("/company")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<ApplicationResponse>>> getApplicationsByCompany() {
        UUID recruiterId = securityUtil.getCurrentUserId();
        List<ApplicationResponse> response = applicationService.getApplicationsByCompany(recruiterId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Applications retrieved", response));
    }

    /**
     * GET /api/v1/applications/recruiter/{id}
     * Recruiter xem chi tiết application
     */
    @GetMapping("/recruiter/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<ApplicationResponse>> getRecruiterApplicationDetail(@PathVariable UUID id) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        ApplicationResponse response = applicationService.getRecruiterApplicationDetail(recruiterId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Application retrieved", response));
    }

    /**
     * PATCH /api/v1/applications/{id}/status
     * Recruiter cập nhật trạng thái application
     */
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<ApplicationResponse>> updateApplicationStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        ApplicationResponse response = applicationService.updateApplicationStatus(recruiterId, id, request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Application status updated", response));
    }
}