// CandidateCvRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Application.CandidateCv;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CandidateCvRepository extends JpaRepository<CandidateCv, UUID> {
    List<CandidateCv> findByCandidateUserIdOrderByCreatedAtDesc(UUID candidateId);

    long countByCandidateUserId(UUID candidateId);

    Optional<CandidateCv> findByCandidateUserIdAndIsPrimaryTrue(UUID candidateId);

    @Modifying
    @Query("UPDATE CandidateCv c SET c.isPrimary = false WHERE c.candidate.userId = :candidateId")
    void clearPrimaryByCandidateId(@Param("candidateId") UUID candidateId);
}