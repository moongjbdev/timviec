package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.common.enums.DocumentType;
import com.khanhminhbui.jobify.dto.company.req.CompanyCreateCompanyRequest;
import com.khanhminhbui.jobify.dto.company.req.CompanyJoinRequestReq;
import com.khanhminhbui.jobify.dto.company.req.CompanyUpdateCompanyRequest;
import com.khanhminhbui.jobify.dto.company.req.CompanyProcessUpdateRequest;
import com.khanhminhbui.jobify.dto.company.res.*;
import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.RecruiterUserResponse;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface CompanyService {

        CompanyDetailResponse createCompany(UUID recruiterId, CompanyCreateCompanyRequest request);

        CompanyDetailResponse getCompanyDetail(UUID companyId, UUID currentUserId, boolean isAdmin);

        CompanyResponse getCompanyPublic(String slug);

        Page<CompanyResponse> searchCompanies(String keyword, int page, int size);

        CompanyDetailResponse getMyCompany(UUID recruiterId);

        CompanyDetailResponse requestUpdate(UUID recruiterId, UUID companyId, CompanyUpdateCompanyRequest request);

        // Join Requests
        CompanyJoinRequestResponse requestJoinCompany(UUID recruiterId, UUID companyId, CompanyJoinRequestReq request);

        List<CompanyJoinRequestResponse> getPendingJoinRequests(UUID ownerId, UUID companyId);

        CompanyJoinRequestResponse processJoinRequest(UUID ownerId, UUID companyId, UUID requestId,
                        CompanyProcessUpdateRequest request);

        void cancelJoinRequest(UUID recruiterId, UUID requestId);

        List<CompanyJoinRequestResponse> getMyJoinRequests(UUID recruiterId);

        void removeMember(UUID ownerId, UUID companyId, UUID memberId);

        List<RecruiterUserResponse> getCompanyMembers(UUID ownerId, UUID companyId);

        // ==================== ADMIN ====================
        /**
         * [ADMIN] Lấy danh sách company chờ verify
         */
        List<CompanyDetailResponse> getPendingCompanies();

        /**
         * [ADMIN] Verify hoặc reject company
         */
        CompanyDetailResponse verifyCompany(UUID adminId, UUID companyId, CompanyProcessUpdateRequest request);

        /**
         * [ADMIN] Lấy danh sách update requests chờ duyệt
         */
        List<CompanyUpdateRequestResponse> getPendingUpdateRequests();

        /**
         * [ADMIN] Xem chi tiết 1 update request
         */
        CompanyUpdateRequestResponse getUpdateRequestDetail(UUID requestId);

        /**
         * [ADMIN] Duyệt hoặc reject update request
         */
        CompanyDetailResponse processUpdateRequest(UUID adminId, UUID requestId, CompanyProcessUpdateRequest request);

        CompanyDetailResponse updateLogo(UUID recruiterId, UUID companyId, MultipartFile logo);

        CompanyDetailResponse updateBanner(UUID recruiterId, UUID companyId, MultipartFile banner);

        List<RecruiterProfileResponse> getCompanyMembers(UUID recruiterId, UUID companyId, String email);
}