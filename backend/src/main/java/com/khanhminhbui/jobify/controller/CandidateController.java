package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.user.req.UpdateCandidateProfileRequest;
import com.khanhminhbui.jobify.dto.user.res.CandidateProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.CvResponse;
import com.khanhminhbui.jobify.service.CandidateService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/candidates")
@RequiredArgsConstructor
public class CandidateController {

    private final CandidateService candidateService;
    private final SecurityUtil securityUtil;

    /**
     * GET /api/v1/candidates/me
     * Candidate xem profile của mình
     */
    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> getMyProfile() {
        UUID userId = securityUtil.getCurrentUserId();
        CandidateProfileResponse response = candidateService.getMyProfile(userId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Profile retrieved", response));
    }

    /**
     * PUT /api/v1/candidates/me
     * Candidate update profile
     */
    @PutMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> updateProfile(
            @Valid @RequestBody UpdateCandidateProfileRequest request) {
        UUID userId = securityUtil.getCurrentUserId();
        CandidateProfileResponse response = candidateService.updateProfile(userId, request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Profile updated", response));
    }

    /**
     * GET /api/v1/candidates/{id}
     * Recruiter xem profile của candidate
     */
    @GetMapping("/{id}")
    @PreAuthorize("permitAll()")
    public ResponseEntity<ApiResponse<CandidateProfileResponse>> getPublicProfile(
            @PathVariable UUID id) {
        CandidateProfileResponse response = candidateService.getPublicProfile(id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Profile retrieved", response));
    }

    /**
     * POST /api/v1/candidates/me/cvs
     * Upload CV (PDF only, max 3)
     */
    @PostMapping("/me/cvs")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<CvResponse>> uploadCv(
            @RequestParam("file") MultipartFile file) {
        UUID userId = securityUtil.getCurrentUserId();
        CvResponse response = candidateService.uploadCv(userId, file);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "CV uploaded", response));
    }

    /**
     * GET /api/v1/candidates/me/cvs
     * List all CVs
     */
    @GetMapping("/me/cvs")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<CvResponse>>> getMyCvs() {
        UUID userId = securityUtil.getCurrentUserId();
        List<CvResponse> response = candidateService.getMyCvs(userId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "CVs retrieved", response));
    }

    /**
     * DELETE /api/v1/candidates/me/cvs/{cvId}
     * Delete a CV
     */
    @DeleteMapping("/me/cvs/{cvId}")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Void>> deleteCv(@PathVariable UUID cvId) {
        UUID userId = securityUtil.getCurrentUserId();
        candidateService.deleteCv(userId, cvId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "CV deleted", null));
    }

    /**
     * PATCH /api/v1/candidates/me/cvs/{cvId}/primary
     * Set CV as primary
     */
    @PatchMapping("/me/cvs/{cvId}/primary")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<CvResponse>> setPrimaryCv(@PathVariable UUID cvId) {
        UUID userId = securityUtil.getCurrentUserId();
        CvResponse response = candidateService.setPrimaryCv(userId, cvId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "CV set as primary", response));
    }

}