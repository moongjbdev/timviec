package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.user.req.UpdateRecruiterProfileRequest;
import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;

import java.util.UUID;

public interface RecruiterService {

    RecruiterProfileResponse getMyProfile(UUID userId);

    RecruiterProfileResponse getPublicProfile(UUID recruiterId);

    RecruiterProfileResponse updateProfile(UUID userId, UpdateRecruiterProfileRequest request);
}