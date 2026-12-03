// CompanyRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Company.Company;
import com.khanhminhbui.jobify.common.enums.CompanyStatus;
import com.khanhminhbui.jobify.entity.CoreUser;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CompanyRepository extends JpaRepository<Company, UUID> {
    Optional<Company> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Company> findByStatus(CompanyStatus status);
    Page<Company> findByNameContainingIgnoreCase(String name, Pageable pageable);
    long countByVerified(Boolean verified);
    long countByStatus(CompanyStatus status);
}