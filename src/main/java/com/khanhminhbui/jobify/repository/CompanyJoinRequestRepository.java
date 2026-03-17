package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.common.enums.RequestStatus;
import com.khanhminhbui.jobify.entity.Company.CompanyJoinRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CompanyJoinRequestRepository extends JpaRepository<CompanyJoinRequest, UUID> {

    List<CompanyJoinRequest> findByCompanyIdAndStatus(UUID companyId, RequestStatus status);

    List<CompanyJoinRequest> findByCompanyId(UUID companyId);

    List<CompanyJoinRequest> findByRequesterUserId(UUID requesterId);

    Optional<CompanyJoinRequest> findByCompanyIdAndRequesterUserId(UUID companyId, UUID requesterId);

    boolean existsByRequesterUserIdAndStatus(UUID requesterId, RequestStatus status);

    boolean existsByCompanyIdAndRequesterUserIdAndStatus(UUID companyId, UUID requesterId, RequestStatus status);


}