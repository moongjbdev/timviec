package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.job.res.SavedJobResponse;
import com.khanhminhbui.jobify.service.SavedJobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/saved-jobs")
@RequiredArgsConstructor
public class SavedJobController {

    private final SavedJobService savedJobService;
    private final SecurityUtil securityUtil;

    /**
     * POST /api/v1/saved-jobs/{jobId}
     * Save a job
     */
    @PostMapping("/{jobId}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<SavedJobResponse>> saveJob(@PathVariable UUID jobId) {
        UUID candidateId = securityUtil.getCurrentUserId();
        SavedJobResponse response = savedJobService.saveJob(candidateId, jobId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Job saved", response));
    }

    /**
     * DELETE /api/v1/saved-jobs/{jobId}
     * Unsave a job
     */
    @DeleteMapping("/{jobId}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Void>> unsaveJob(@PathVariable UUID jobId) {
        UUID candidateId = securityUtil.getCurrentUserId();
        savedJobService.unsaveJob(candidateId, jobId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Job unsaved", null));
    }

    /**
     * GET /api/v1/saved-jobs
     * Get all saved jobs
     */
    @GetMapping
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<SavedJobResponse>>> getMySavedJobs() {
        UUID candidateId = securityUtil.getCurrentUserId();
        List<SavedJobResponse> response = savedJobService.getMySavedJobs(candidateId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Saved jobs retrieved", response));
    }

    /**
     * GET /api/v1/saved-jobs/{jobId}/check
     * Check if job is saved
     */
    @GetMapping("/{jobId}/check")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Boolean>> isJobSaved(@PathVariable UUID jobId) {
        UUID candidateId = securityUtil.getCurrentUserId();
        boolean isSaved = savedJobService.isJobSaved(candidateId, jobId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Check completed", isSaved));
    }
}