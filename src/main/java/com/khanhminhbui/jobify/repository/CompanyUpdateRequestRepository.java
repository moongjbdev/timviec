// CompanyUpdateRequestRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Company.CompanyUpdateRequest;
import com.khanhminhbui.jobify.common.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CompanyUpdateRequestRepository extends JpaRepository<CompanyUpdateRequest, UUID> {
    List<CompanyUpdateRequest> findByCompanyId(UUID companyId);

    List<CompanyUpdateRequest> findByStatus(RequestStatus status);

    List<CompanyUpdateRequest> findByCompanyIdAndStatus(UUID companyId, RequestStatus status);

    boolean existsByCompanyIdAndStatus(UUID companyId, RequestStatus status);

    // Tìm request mới nhất
    CompanyUpdateRequest findTopByCompanyIdOrderByCreatedAtDesc(UUID companyId);
}