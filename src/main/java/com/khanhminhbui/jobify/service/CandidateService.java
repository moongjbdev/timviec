package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.user.req.UpdateCandidateProfileRequest;
import com.khanhminhbui.jobify.dto.user.res.CandidateProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.CvResponse;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface CandidateService {

    /**
     * Lấy profile của candidate (bao gồm skills)
     * @param userId ID của user
     * @return CandidateProfileResponse
     */
    CandidateProfileResponse getMyProfile(UUID userId);

    /**
     * Lấy public profile để Recruiter xem
     * @param candidateId ID của candidate
     * @return CandidateProfileResponse (có thể ẩn một số thông tin)
     */
    CandidateProfileResponse getPublicProfile(UUID candidateId);

    /**
     * Update profile candidate
     * - Update CoreUser (fullName, phone) nếu có
     * - Update CandidateUser (headline, bio, etc.)
     * - Sync skills (xóa cũ, thêm mới)
     * @param userId ID của user
     * @param request Data cần update
     * @return CandidateProfileResponse sau khi update
     */
    CandidateProfileResponse updateProfile(UUID userId, UpdateCandidateProfileRequest request);


    CvResponse uploadCv(UUID userId, MultipartFile file);

    List<CvResponse> getMyCvs(UUID userId);

    void deleteCv(UUID userId, UUID cvId);

    CvResponse setPrimaryCv(UUID userId, UUID cvId);
}