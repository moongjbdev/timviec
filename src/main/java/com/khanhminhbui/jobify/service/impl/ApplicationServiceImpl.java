package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import com.khanhminhbui.jobify.common.enums.JobStatus;
import com.khanhminhbui.jobify.dto.application.req.ApplyJobRequest;
import com.khanhminhbui.jobify.dto.application.req.UpdateApplicationStatusRequest;
import com.khanhminhbui.jobify.dto.application.res.ApplicationResponse;
import com.khanhminhbui.jobify.entity.Application.Application;
import com.khanhminhbui.jobify.entity.Application.CandidateCv;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.ForbiddenException;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.ApplicationMapper;
import com.khanhminhbui.jobify.repository.*;
import com.khanhminhbui.jobify.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final CandidateUserRepository candidateUserRepository;
    private final CandidateCvRepository candidateCvRepository;
    private final RecruiterUserRepository recruiterUserRepository;
    private final ApplicationMapper applicationMapper;

    // ==================== CANDIDATE ====================

    @Override
    @Transactional
    public ApplicationResponse applyJob(UUID candidateId, UUID jobId, ApplyJobRequest request) {
        // 1. Get candidate
        CandidateUser candidate = candidateUserRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        // 2. Get job and validate
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getStatus() != JobStatus.PUBLISHED) {
            throw new BadRequestException("This job is not accepting applications");
        }

        if (job.getDeadline() != null && job.getDeadline().isBefore(Instant.now())) {
            throw new BadRequestException("Application deadline has passed");
        }

        // 3. Check already applied
        if (applicationRepository.existsByJobIdAndCandidateUserId(jobId, candidateId)) {
            throw new BadRequestException("You have already applied to this job");
        }

        // 4. Get CV
        CandidateCv cv = candidateCvRepository.findById(request.getCvId())
                .orElseThrow(() -> new ResourceNotFoundException("CV not found"));

        // Verify CV ownership
        if (!cv.getCandidate().getUserId().equals(candidateId)) {
            throw new ForbiddenException("This CV does not belong to you");
        }

        // 5. Create application
        Application application = new Application();
        application.setJob(job);
        application.setCandidate(candidate);
        application.setCv(cv);
        application.setContactEmail(request.getContactEmail() != null
                ? request.getContactEmail()
                : candidate.getCoreUser().getEmail());
        application.setCoverLetter(request.getCoverLetter());
        application.setStatus(ApplicationStatus.PENDING);
        application.setAppliedAt(Instant.now());

        application = applicationRepository.save(application);

        // 6. Update job applications count
        job.setApplicationsCount(job.getApplicationsCount() + 1);
        jobRepository.save(job);

        log.info("Candidate {} applied to job {}", candidateId, jobId);
        return applicationMapper.toApplicationResponse(application);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getMyApplications(UUID candidateId) {
        List<Application> applications = applicationRepository.findByCandidateUserIdOrderByAppliedAtDesc(candidateId);
        return applicationMapper.toApplicationResponseList(applications);
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationDetail(UUID candidateId, UUID applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getCandidate().getUserId().equals(candidateId)) {
            throw new ForbiddenException("You don't have permission to view this application");
        }

        return applicationMapper.toApplicationResponse(application);
    }

    @Override
    @Transactional
    public void withdrawApplication(UUID candidateId, UUID applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        if (!application.getCandidate().getUserId().equals(candidateId)) {
            throw new ForbiddenException("You don't have permission to withdraw this application");
        }

        if (application.getStatus() != ApplicationStatus.PENDING) {
            throw new BadRequestException("Can only withdraw pending applications");
        }

        // Decrease job applications count
        Job job = application.getJob();
        job.setApplicationsCount(Math.max(0, job.getApplicationsCount() - 1));
        jobRepository.save(job);

        applicationRepository.delete(application);
        log.info("Candidate {} withdrew application {}", candidateId, applicationId);
    }

    // ==================== RECRUITER ====================

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicationsByJob(UUID recruiterId, UUID jobId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        // Verify recruiter belongs to the same company
        validateRecruiterCompanyAccess(recruiter, job);

        List<Application> applications = applicationRepository.findByJobIdOrderByAppliedAtDesc(jobId);
        return applicationMapper.toApplicationResponseList(applications);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplicationsByCompany(UUID recruiterId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);

        if (recruiter.getCompany() == null) {
            throw new BadRequestException("You don't belong to any company");
        }

        List<Application> applications = applicationRepository.findByCompanyId(recruiter.getCompany().getId());
        return applicationMapper.toApplicationResponseList(applications);
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponse getRecruiterApplicationDetail(UUID recruiterId, UUID applicationId) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Verify recruiter belongs to the same company
        validateRecruiterCompanyAccess(recruiter, application.getJob());

        return applicationMapper.toApplicationResponse(application);
    }

    @Override
    @Transactional
    public ApplicationResponse updateApplicationStatus(UUID recruiterId, UUID applicationId,
            UpdateApplicationStatusRequest request) {
        RecruiterUser recruiter = getRecruiterOrThrow(recruiterId);

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));

        // Verify recruiter belongs to the same company
        validateRecruiterCompanyAccess(recruiter, application.getJob());

        application.setStatus(request.getStatus());
        if (request.getRecruiterNotes() != null) {
            application.setRecruiterNotes(request.getRecruiterNotes());
        }

        application = applicationRepository.save(application);
        log.info("Recruiter {} updated application {} status to {}", recruiterId, applicationId, request.getStatus());

        return applicationMapper.toApplicationResponse(application);
    }

    // ==================== HELPER ====================

    private RecruiterUser getRecruiterOrThrow(UUID recruiterId) {
        return recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));
    }

    private void validateRecruiterCompanyAccess(RecruiterUser recruiter, Job job) {
        if (recruiter.getCompany() == null ||
                !recruiter.getCompany().getId().equals(job.getCompany().getId())) {
            throw new ForbiddenException("You don't have permission to access this job's applications");
        }
    }

    @Override
    @Transactional(readOnly = true)
    public boolean checkApplied(UUID candidateId, UUID jobId) {
        return applicationRepository.existsByJobIdAndCandidateUserId(jobId, candidateId);
    }
}