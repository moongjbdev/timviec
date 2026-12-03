// CandidateSkillRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Job.CandidateSkill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CandidateSkillRepository extends JpaRepository<CandidateSkill, UUID> {
    List<CandidateSkill> findByCandidateUserUserId(UUID candidateId);


    // Tối ưu @Query bulk delete chỉ chạy 1 lần thay vì phải Loop
    @Modifying
    @Query("DELETE FROM CandidateSkill cs WHERE cs.candidateUser.userId = :userId")
    void deleteAllByCandidateUserId(@Param("userId") UUID userId);

}