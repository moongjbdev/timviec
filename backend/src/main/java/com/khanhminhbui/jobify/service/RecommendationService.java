package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.job.res.JobWithMatchScoreResponse;

import java.util.List;
import java.util.UUID;

public interface RecommendationService {

    /**
     * Lấy danh sách jobs tương tự với job đang xem.
     * Nếu candidateId != null → tính thêm profile match score.
     */
    List<JobWithMatchScoreResponse> getSimilarJobs(UUID jobId, UUID candidateId, int limit);

    /**
     * Tính profile match score cho 1 job cụ thể (CANDIDATE only).
     */
    int calculateProfileMatchScore(UUID candidateId, UUID jobId);
}
