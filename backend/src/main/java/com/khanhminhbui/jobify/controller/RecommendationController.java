package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.dto.job.res.JobWithMatchScoreResponse;
import com.khanhminhbui.jobify.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/recommendations")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    /**
     * Lấy danh sách jobs tương tự.
     * - Guest: trả về similar jobs (không có profileMatchScore)
     * - Candidate: trả về similar jobs + profileMatchScore
     */
    @GetMapping("/jobs/{jobId}/similar")
    public ResponseEntity<ApiResponse<List<JobWithMatchScoreResponse>>> getSimilarJobs(
            @PathVariable UUID jobId,
            @RequestParam(defaultValue = "5") int limit,
            @AuthenticationPrincipal Jwt jwt) {
        UUID candidateId = null;

        // Nếu user đã login và là CANDIDATE → tính profile match score
        if (jwt != null) {
            String role = jwt.getClaimAsString("role");
            if ("CANDIDATE".equals(role)) {
                String userIdStr = jwt.getClaim("user_id");
                if (userIdStr != null) {
                    candidateId = UUID.fromString(userIdStr);
                }
            }
        }

        List<JobWithMatchScoreResponse> similarJobs = recommendationService.getSimilarJobs(jobId, candidateId, limit);

        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Similar jobs retrieved",
                similarJobs));
    }

    /**
     * Tính profile match score cho 1 job cụ thể (CANDIDATE only).
     */
    @GetMapping("/jobs/{jobId}/match-score")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getMatchScore(
            @PathVariable UUID jobId,
            @AuthenticationPrincipal Jwt jwt) {
        String userIdStr = jwt.getClaim("user_id");
        UUID candidateId = UUID.fromString(userIdStr);
        int matchScore = recommendationService.calculateProfileMatchScore(candidateId, jobId);

        Map<String, Object> result = Map.of(
                "jobId", jobId,
                "matchScore", matchScore);

        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Match score calculated",
                result));
    }
}
