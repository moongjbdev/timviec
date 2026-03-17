// ApplicationRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Application.Application;
import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {
    // Candidate: xem applications của mình
    List<Application> findByCandidateUserIdOrderByAppliedAtDesc(UUID candidateId);

    // Check đã apply chưa
    boolean existsByJobIdAndCandidateUserId(UUID jobId, UUID candidateId);

    // Recruiter: xem applications của 1 job
    List<Application> findByJobIdOrderByAppliedAtDesc(UUID jobId);

    // Recruiter: xem applications theo status
    List<Application> findByJobIdAndStatusOrderByAppliedAtDesc(UUID jobId, ApplicationStatus status);

    // Recruiter: xem tất cả applications của company
    @Query("SELECT a FROM Application a WHERE a.job.company.id = :companyId ORDER BY a.appliedAt DESC")
    List<Application> findByCompanyId(@Param("companyId") UUID companyId);

    // Count applications cho job
    long countByJobId(UUID jobId);

    long countByStatus(ApplicationStatus status);
    long countByAppliedAtAfter(Instant date);
}