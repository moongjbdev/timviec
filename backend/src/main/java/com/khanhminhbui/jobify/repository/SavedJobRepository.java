// SavedJobRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Application.SavedJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SavedJobRepository extends JpaRepository<SavedJob, UUID> {

    List<SavedJob> findByCandidateUserIdOrderBySavedAtDesc(UUID candidateId);

    Optional<SavedJob> findByCandidateUserIdAndJobId(UUID candidateId, UUID jobId);

    boolean existsByCandidateUserIdAndJobId(UUID candidateId, UUID jobId);

    void deleteByCandidateUserIdAndJobId(UUID candidateId, UUID jobId);
}