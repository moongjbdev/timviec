package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.job.res.SavedJobResponse;

import java.util.List;
import java.util.UUID;

public interface SavedJobService {

    SavedJobResponse saveJob(UUID candidateId, UUID jobId);

    void unsaveJob(UUID candidateId, UUID jobId);

    List<SavedJobResponse> getMySavedJobs(UUID candidateId);

    boolean isJobSaved(UUID candidateId, UUID jobId);
}