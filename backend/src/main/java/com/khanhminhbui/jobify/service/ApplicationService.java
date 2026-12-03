package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.application.req.ApplyJobRequest;
import com.khanhminhbui.jobify.dto.application.req.UpdateApplicationStatusRequest;
import com.khanhminhbui.jobify.dto.application.res.ApplicationResponse;

import java.util.List;
import java.util.UUID;

public interface ApplicationService {

    // Candidate
    ApplicationResponse applyJob(UUID candidateId, UUID jobId, ApplyJobRequest request);

    List<ApplicationResponse> getMyApplications(UUID candidateId);

    ApplicationResponse getApplicationDetail(UUID candidateId, UUID applicationId);

    void withdrawApplication(UUID candidateId, UUID applicationId);

    // Recruiter
    List<ApplicationResponse> getApplicationsByJob(UUID recruiterId, UUID jobId);

    List<ApplicationResponse> getApplicationsByCompany(UUID recruiterId);

    ApplicationResponse getRecruiterApplicationDetail(UUID recruiterId, UUID applicationId);

    ApplicationResponse updateApplicationStatus(UUID recruiterId, UUID applicationId,
            UpdateApplicationStatusRequest request);

    // Check if candidate applied for a job
    boolean checkApplied(UUID candidateId, UUID jobId);
}