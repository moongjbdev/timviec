// CandidateUserRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.CandidateUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CandidateUserRepository extends JpaRepository<CandidateUser, UUID> {
}