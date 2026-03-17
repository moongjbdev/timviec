package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.dto.user.req.UpdateRecruiterProfileRequest;
import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.RecruiterMapper;
import com.khanhminhbui.jobify.repository.RecruiterUserRepository;
import com.khanhminhbui.jobify.service.RecruiterService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RecruiterServiceImpl implements RecruiterService {

    private final RecruiterUserRepository recruiterUserRepository;
    private final RecruiterMapper recruiterMapper;

    @Override
    @Transactional(readOnly = true)
    public RecruiterProfileResponse getMyProfile(UUID userId) {
        RecruiterUser recruiter = recruiterUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        return recruiterMapper.toRecruiterProfileResponse(recruiter);
    }

    @Override
    @Transactional(readOnly = true)
    public RecruiterProfileResponse getPublicProfile(UUID recruiterId) {
        return getMyProfile(recruiterId);
    }

    @Override
    @Transactional
    public RecruiterProfileResponse updateProfile(UUID userId, UpdateRecruiterProfileRequest request) {
        RecruiterUser recruiter = recruiterUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        // Update fields nếu có gửi lên
        if (request.getJobTitle() != null) {
            recruiter.setJobTitle(request.getJobTitle());
        }
        if (request.getWorkEmail() != null) {
            recruiter.setWorkEmail(request.getWorkEmail());
        }
        if (request.getDepartment() != null) {
            recruiter.setDepartment(request.getDepartment());
        }

        recruiterUserRepository.save(recruiter);

        return recruiterMapper.toRecruiterProfileResponse(recruiter);
    }
}