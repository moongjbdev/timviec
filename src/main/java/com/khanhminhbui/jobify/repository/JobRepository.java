// JobRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.dto.job.req.JobSearchRequest;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.common.enums.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface JobRepository extends JpaRepository<Job, UUID>, JpaSpecificationExecutor<Job> {
        Optional<Job> findBySlug(String slug);

        List<Job> findByCompanyId(UUID companyId);

        List<Job> findByCompanyIdAndStatus(UUID companyId, JobStatus status);

        @Query("SELECT j FROM Job j WHERE j.company.id = :companyId ORDER BY j.createdAt DESC")
        List<Job> findByCompanyIdOrderByCreatedAtDesc(@Param("companyId") UUID companyId);

        @Query("SELECT j FROM Job j WHERE j.recruiter.userId = :recruiterId ORDER BY j.createdAt DESC")
        List<Job> findByRecruiterIdOrderByCreatedAtDesc(@Param("recruiterId") UUID recruiterId);

        boolean existsBySlug(String slug);

        long countByStatus(JobStatus status);

        long countByCreatedAtAfter(Instant date);

        // ========= RECOMMENDATION QUERIES (2-step pattern) =========

        // Step 1a: Lấy job IDs có skills trùng, xếp theo số skill trùng giảm dần
        @Query("""
                        SELECT j.id FROM Job j
                        JOIN j.jobSkills js
                        WHERE js.skill.id IN :skillIds
                          AND j.id != :excludeJobId
                          AND j.status = com.khanhminhbui.jobify.common.enums.JobStatus.PUBLISHED
                          AND (j.deadline IS NULL OR j.deadline > CURRENT_TIMESTAMP)
                        GROUP BY j.id
                        ORDER BY COUNT(js) DESC, j.createdAt DESC
                        """)
        List<UUID> findJobIdsWithSharedSkills(
                        @Param("skillIds") List<UUID> skillIds,
                        @Param("excludeJobId") UUID excludeJobId,
                        Pageable pageable);

        // Step 1b: Lấy job IDs mới nhất (fallback khi không có skills)
        @Query("""
                        SELECT j.id FROM Job j
                        WHERE j.id != :excludeJobId
                          AND j.status = com.khanhminhbui.jobify.common.enums.JobStatus.PUBLISHED
                          AND (j.deadline IS NULL OR j.deadline > CURRENT_TIMESTAMP)
                        ORDER BY j.createdAt DESC
                        """)
        List<UUID> findRecentPublishedJobIds(
                        @Param("excludeJobId") UUID excludeJobId,
                        Pageable pageable);

        // Step 2: Fetch đầy đủ entities + eager load skills (tránh N+1)
        @Query("""
                        SELECT DISTINCT j FROM Job j
                        LEFT JOIN FETCH j.jobSkills js
                        LEFT JOIN FETCH js.skill
                        WHERE j.id IN :ids
                        """)
        List<Job> findByIdsWithSkills(@Param("ids") List<UUID> ids);

}