// CoreUserRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.entity.CoreUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CoreUserRepository extends JpaRepository<CoreUser, UUID> {
    Optional<CoreUser> findByEmail(String email);
    boolean existsByEmail(String email);
    Page<CoreUser> findByEmailContainingIgnoreCase(String email, Pageable pageable);
    long countByRole(UserRole role);
    long countByCreatedAtAfter(Instant date);
}