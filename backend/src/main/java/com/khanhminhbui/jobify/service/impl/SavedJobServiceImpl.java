package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.common.enums.JobStatus;
import com.khanhminhbui.jobify.dto.job.res.SavedJobResponse;
import com.khanhminhbui.jobify.entity.Application.SavedJob;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.repository.CandidateUserRepository;
import com.khanhminhbui.jobify.repository.JobRepository;
import com.khanhminhbui.jobify.repository.SavedJobRepository;
import com.khanhminhbui.jobify.service.SavedJobService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SavedJobServiceImpl implements SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final CandidateUserRepository candidateUserRepository;

    @Override
    @Transactional
    public SavedJobResponse saveJob(UUID candidateId, UUID jobId) {
        // Check candidate exists
        CandidateUser candidate = candidateUserRepository.findById(candidateId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate not found"));

        // Check job exists and is published
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getStatus() != JobStatus.PUBLISHED) {
            throw new BadRequestException("Cannot save a job that is not published");
        }

        // Check already saved
        if (savedJobRepository.existsByCandidateUserIdAndJobId(candidateId, jobId)) {
            throw new BadRequestException("Job already saved");
        }

        // Save job
        SavedJob savedJob = new SavedJob();
        savedJob.setCandidate(candidate);
        savedJob.setJob(job);
        savedJob.setSavedAt(Instant.now());

        savedJob = savedJobRepository.save(savedJob);
        log.info("Candidate {} saved job {}", candidateId, jobId);

        return toSavedJobResponse(savedJob);
    }

    @Override
    @Transactional
    public void unsaveJob(UUID candidateId, UUID jobId) {
        SavedJob savedJob = savedJobRepository.findByCandidateUserIdAndJobId(candidateId, jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Saved job not found"));

        savedJobRepository.delete(savedJob);
        log.info("Candidate {} unsaved job {}", candidateId, jobId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SavedJobResponse> getMySavedJobs(UUID candidateId) {
        List<SavedJob> savedJobs = savedJobRepository.findByCandidateUserIdOrderBySavedAtDesc(candidateId);
        return savedJobs.stream()
                .map(this::toSavedJobResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public boolean isJobSaved(UUID candidateId, UUID jobId) {
        return savedJobRepository.existsByCandidateUserIdAndJobId(candidateId, jobId);
    }

    // ==================== HELPER ====================

    private SavedJobResponse toSavedJobResponse(SavedJob savedJob) {
        SavedJobResponse res = new SavedJobResponse();
        res.setSavedJobId(savedJob.getId());
        res.setSavedAt(savedJob.getSavedAt());

        Job job = savedJob.getJob();
        res.setJobId(job.getId());
        res.setJobTitle(job.getTitle());
        res.setJobSlug(job.getSlug());
        res.setLocation(job.getLocation());
        res.setJobType(job.getJobType());
        res.setExperienceLevel(job.getExperienceLevel());
        res.setRemoteType(job.getRemoteType());
        res.setSalaryMin(job.getSalaryMin());
        res.setSalaryMax(job.getSalaryMax());
        res.setSalaryCurrency(job.getSalaryCurrency());
        res.setDeadline(job.getDeadline());

        res.setCompanyId(job.getCompany().getId());
        res.setCompanyName(job.getCompany().getName());
        res.setCompanyLogo(job.getCompany().getLogoUrl());

        return res;
    }
}