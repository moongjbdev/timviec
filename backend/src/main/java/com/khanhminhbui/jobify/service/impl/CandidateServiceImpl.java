package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.dto.user.req.UpdateCandidateProfileRequest;
import com.khanhminhbui.jobify.dto.user.res.CandidateProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.CvResponse;
import com.khanhminhbui.jobify.entity.Application.CandidateCv;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.Job.CandidateSkill;
import com.khanhminhbui.jobify.entity.Job.Skill;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.ForbiddenException;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.CandidateMapper;
import com.khanhminhbui.jobify.repository.*;
import com.khanhminhbui.jobify.service.CandidateService;
import com.khanhminhbui.jobify.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CandidateServiceImpl implements CandidateService {

    private final CandidateUserRepository candidateUserRepository;
    private final CoreUserRepository coreUserRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final SkillRepository skillRepository;
    private final CandidateMapper candidateMapper;

    private final CandidateCvRepository candidateCvRepository;
    private final FileStorageService fileStorageService;

    private static final int MAX_CV_COUNT = 3;
    private static final String CV_FOLDER = "cvs";

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getMyProfile(UUID userId) {
        CandidateUser candidate = candidateUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        List<CandidateSkill> skills = candidateSkillRepository.findByCandidateUserUserId(userId);

        return candidateMapper.toCandidateProfileResponse(candidate, skills);
    }

    @Override
    @Transactional(readOnly = true)
    public CandidateProfileResponse getPublicProfile(UUID candidateId) {
        CandidateProfileResponse profile = getMyProfile(candidateId);

        // Mask sensitive data
        if (profile.getEmail() != null && profile.getEmail().length() > 3) {
            String[] parts = profile.getEmail().split("@");
            if (parts.length > 1) {
                profile.setEmail(parts[0].substring(0, Math.min(3, parts[0].length())) + "***@" + parts[1]);
            }
        }

        if (profile.getPhone() != null && profile.getPhone().length() > 3) {
            profile.setPhone(profile.getPhone().substring(0, profile.getPhone().length() - 3) + "***");
        }

        return profile;
    }

    @Override
    @Transactional
    public CandidateProfileResponse updateProfile(UUID userId, UpdateCandidateProfileRequest request) {
        // 1. Lấy CandidateUser
        CandidateUser candidate = candidateUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        // 2. Update CandidateUser fields (chỉ update nếu có gửi lên)
        if (request.getHeadline() != null) {
            candidate.setHeadline(request.getHeadline());
        }
        if (request.getBio() != null) {
            candidate.setBio(request.getBio());
        }
        if (request.getYearsOfExperience() != null) {
            candidate.setYearsOfExperience(request.getYearsOfExperience());
        }
        if (request.getCurrentLevel() != null) {
            candidate.setCurrentLevel(request.getCurrentLevel());
        }

        if (request.getLocation() != null) {
            candidate.setLocation(request.getLocation());
        }
        if (request.getAvailabilityStatus() != null) {
            candidate.setAvailabilityStatus(request.getAvailabilityStatus());
        }
        if (request.getLinkedinUrl() != null) {
            candidate.setLinkedinUrl(request.getLinkedinUrl());
        }
        if (request.getGithubUrl() != null) {
            candidate.setGithubUrl(request.getGithubUrl());
        }
        if (request.getPortfolioUrl() != null) {
            candidate.setPortfolioUrl(request.getPortfolioUrl());
        }

        candidateUserRepository.save(candidate);

        // 3. Sync skills nếu có gửi skillIds
        if (request.getSkillIds() != null) {
            syncSkills(candidate, request.getSkillIds());
        }

        // 4. Trả về profile đã update
        List<CandidateSkill> skills = candidateSkillRepository.findByCandidateUserUserId(userId);
        return candidateMapper.toCandidateProfileResponse(candidate, skills);
    }

    @Override
    @Transactional
    public CvResponse uploadCv(UUID userId, MultipartFile file) {
        CandidateUser candidate = candidateUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));
        // Check max CV limit
        long currentCount = candidateCvRepository.countByCandidateUserId(userId);
        if (currentCount >= MAX_CV_COUNT) {
            throw new BadRequestException("Maximum " + MAX_CV_COUNT + " CVs allowed");
        }
        // Validate PDF only
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new BadRequestException("Only PDF files are allowed");
        }

        String extension = getFileExtension(file.getOriginalFilename());
        String filename = "cv_" + System.currentTimeMillis() + extension;
        // Upload file
        String folder = CV_FOLDER + "/" + userId;

        // Upload to MinIO
        String filePath = fileStorageService.uploadPrivate(file, folder, filename);
        // Save to DB
        CandidateCv cv = new CandidateCv();
        cv.setCandidate(candidate);
        cv.setOriginalName(file.getOriginalFilename());
        cv.setFilePath(filePath);
        cv.setFileSize(file.getSize());
        cv.setContentType(contentType);

        // If first CV, set as primary
        cv.setIsPrimary(currentCount == 0);
        cv = candidateCvRepository.save(cv);

        return candidateMapper.toCvResponse(cv);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CvResponse> getMyCvs(UUID userId) {
        List<CandidateCv> cvs = candidateCvRepository.findByCandidateUserIdOrderByCreatedAtDesc(userId);
        return candidateMapper.toCvResponseList(cvs);
    }

    @Override
    @Transactional
    public void deleteCv(UUID userId, UUID cvId) {
        CandidateCv cv = candidateCvRepository.findById(cvId)
                .orElseThrow(() -> new ResourceNotFoundException("CV not found"));
        // Verify ownership
        if (!cv.getCandidate().getUserId().equals(userId)) {
            throw new ForbiddenException("You don't have permission to delete this CV");
        }
        // Delete from MinIO
        try {
            fileStorageService.deletePrivate(cv.getFilePath());
        } catch (Exception e) {
            log.warn("Failed to delete CV file from storage: {}", cv.getFilePath());
        }
        // Delete from DB
        candidateCvRepository.delete(cv);
    }

    @Override
    @Transactional
    public CvResponse setPrimaryCv(UUID userId, UUID cvId) {
        CandidateCv cv = candidateCvRepository.findById(cvId)
                .orElseThrow(() -> new ResourceNotFoundException("CV not found"));
        // Verify ownership
        if (!cv.getCandidate().getUserId().equals(userId)) {
            throw new ForbiddenException("You don't have permission to modify this CV");
        }
        // Clear all primary flags for this candidate
        candidateCvRepository.clearPrimaryByCandidateId(userId);
        // Set this CV as primary
        cv.setIsPrimary(true);
        cv = candidateCvRepository.save(cv);
        return candidateMapper.toCvResponse(cv);
    }

    // ---------------------------------- HELPER ----------------------------------
    /**
     * Sync skills: Xóa hết skills cũ, thêm skills mới
     * Cách này đơn giản, phù hợp khi số lượng skills ít
     */
    private void syncSkills(CandidateUser candidate, List<UUID> skillIds) {
        // Xóa tất cả skills cũ
        candidateSkillRepository.deleteAllByCandidateUserId(candidate.getUserId());

        // Thêm skills mới
        if (skillIds != null && !skillIds.isEmpty()) {
            List<CandidateSkill> newSkills = new ArrayList<>();

            for (UUID skillId : skillIds) {
                Skill skill = skillRepository.findById(skillId)
                        .orElseThrow(() -> new ResourceNotFoundException("Skill not found: " + skillId));

                CandidateSkill candidateSkill = new CandidateSkill();
                candidateSkill.setCandidateUser(candidate);
                candidateSkill.setSkill(skill);
                newSkills.add(candidateSkill);
            }

            candidateSkillRepository.saveAll(newSkills);
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return ".jpg";
        }
        return filename.substring(filename.lastIndexOf("."));
    }
}