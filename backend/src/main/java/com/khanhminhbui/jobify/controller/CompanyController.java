package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.common.enums.DocumentType;
import com.khanhminhbui.jobify.common.util.SecurityUtil;
import com.khanhminhbui.jobify.dto.company.req.CompanyCreateCompanyRequest;
import com.khanhminhbui.jobify.dto.company.req.CompanyJoinRequestReq;
import com.khanhminhbui.jobify.dto.company.req.CompanyProcessUpdateRequest;
import com.khanhminhbui.jobify.dto.company.req.CompanyUpdateCompanyRequest;
import com.khanhminhbui.jobify.dto.company.res.CompanyDetailResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyDocumentResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyJoinRequestResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyUpdateRequestResponse;
import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.RecruiterUserResponse;
import com.khanhminhbui.jobify.service.CompanyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/companies")
@RequiredArgsConstructor
public class CompanyController {

    private final CompanyService companyService;
    private final SecurityUtil securityUtil;

    // ==================== RECRUITER ENDPOINTS ====================

    /**
     * POST /api/v1/companies
     * Recruiter tạo company mới
     */
    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> createCompany(
            @Valid @RequestBody CompanyCreateCompanyRequest request) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        CompanyDetailResponse response = companyService.createCompany(recruiterId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Company created", response));
    }

    /**
     * GET /api/v1/companies/my
     * Xem company của mình (Recruiter)
     */
    @GetMapping("/my")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> getMyCompany() {
        UUID recruiterId = securityUtil.getCurrentUserId();
        CompanyDetailResponse response = companyService.getMyCompany(recruiterId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Company retrieved", response));
    }

    /**
     * GET /api/v1/companies
     * Search companies
     */
    @GetMapping
    public ResponseEntity<ApiResponse<Page<CompanyResponse>>> searchCompanies(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<CompanyResponse> response = companyService.searchCompanies(keyword, page, size);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Companies retrieved", response));
    }

    /**
     * GET /api/v1/companies/{identifier}
     * Xem company public (tất cả roles) - hỗ trợ cả UUID và slug
     */
    @GetMapping("/{identifier}")
    public ResponseEntity<ApiResponse<CompanyResponse>> getCompanyPublic(@PathVariable String identifier) {
        CompanyResponse response = companyService.getCompanyPublic(identifier);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Company retrieved", response));
    }

    /**
     * GET /api/v1/companies/{id}/detail
     * Xem chi tiết company (Owner hoặc Admin)
     */
    @GetMapping("/{id}/detail")
    @PreAuthorize("hasRole('RECRUITER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> getCompanyDetail(@PathVariable UUID id) {
        UUID currentUserId = securityUtil.getCurrentUserId();
        boolean isAdmin = securityUtil.hasRole("ADMIN");
        CompanyDetailResponse response = companyService.getCompanyDetail(id, currentUserId, isAdmin);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Company retrieved", response));
    }

    /**
     * POST /api/v1/companies/{id}/update-requests
     * Gửi request update (cần admin duyệt nếu company đã ACTIVE)
     */
    @PostMapping("/{id}/update-requests")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> requestUpdate(
            @PathVariable UUID id,
            @Valid @RequestBody CompanyUpdateCompanyRequest request) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        CompanyDetailResponse response = companyService.requestUpdate(recruiterId, id, request);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Update request submitted", response));
    }

    /**
     * PUT /api/v1/companies/{id}/logo
     * Update logo company (không cần admin duyệt)
     */
    @PutMapping(value = "/{id}/logo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> updateLogo(
            @PathVariable UUID id,
            @RequestPart("logo") MultipartFile logo) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        CompanyDetailResponse response = companyService.updateLogo(recruiterId, id, logo);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Logo updated successfully", response));
    }

    /**
     * PUT /api/v1/companies/{id}/banner
     * Update banner company (không cần admin duyệt)
     */
    @PutMapping(value = "/{id}/banner", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> updateBanner(
            @PathVariable UUID id,
            @RequestPart("banner") MultipartFile banner) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        CompanyDetailResponse response = companyService.updateBanner(recruiterId, id, banner);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Banner updated successfully", response));
    }

    // ======================== JOIN REQUESTS ========================

    /**
     * GET /api/v1/companies/{companyId}/members
     * Owner search members by email
     */
    @GetMapping("/{companyId}/members")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<RecruiterProfileResponse>>> getCompanyMembers(
            @PathVariable UUID companyId,
            @RequestParam(required = false) String email) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        List<RecruiterProfileResponse> response = companyService.getCompanyMembers(recruiterId, companyId, email);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Members retrieved", response));
    }

    /**
     * POST /api/v1/companies/{id}/join-requests
     * Recruiter gửi request join company
     */
    @PostMapping("/{id}/join-requests")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyJoinRequestResponse>> requestJoinCompany(
            @PathVariable UUID id,
            @RequestBody(required = false) CompanyJoinRequestReq request) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        if (request == null) {
            request = new CompanyJoinRequestReq();
        }
        CompanyJoinRequestResponse response = companyService.requestJoinCompany(recruiterId, id, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ApiResponse<>(HttpStatus.CREATED.value(), "Join request submitted", response));
    }

    /**
     * GET /api/v1/companies/{id}/join-requests
     * Company owner xem danh sách pending join requests
     */
    @GetMapping("/{id}/join-requests")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<CompanyJoinRequestResponse>>> getPendingJoinRequests(
            @PathVariable UUID id) {
        UUID ownerId = securityUtil.getCurrentUserId();
        List<CompanyJoinRequestResponse> response = companyService.getPendingJoinRequests(ownerId, id);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Join requests retrieved", response));
    }

    /**
     * POST /api/v1/companies/{id}/join-requests/{requestId}/process
     * Company owner approve/reject join request
     */
    @PostMapping("/{id}/join-requests/{requestId}/process")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<CompanyJoinRequestResponse>> processJoinRequest(
            @PathVariable UUID id,
            @PathVariable UUID requestId,
            @Valid @RequestBody CompanyProcessUpdateRequest request) {
        UUID ownerId = securityUtil.getCurrentUserId();
        CompanyJoinRequestResponse response = companyService.processJoinRequest(ownerId, id, requestId, request);
        String message = Boolean.TRUE.equals(request.getApproved()) ? "Request approved" : "Request rejected";
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), message, response));
    }

    /**
     * DELETE /api/v1/companies/{id}/join-requests/{requestId}
     * Recruiter hủy request của mình
     */
    @DeleteMapping("/{id}/join-requests/{requestId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Void>> cancelJoinRequest(
            @PathVariable UUID id,
            @PathVariable UUID requestId) {
        UUID recruiterId = securityUtil.getCurrentUserId();
        companyService.cancelJoinRequest(recruiterId, requestId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Join request cancelled", null));
    }

    /**
     * GET /api/v1/recruiters/me/join-requests
     * Recruiter xem các join requests của mình
     * (Có thể đặt trong RecruiterController thay vì CompanyController)
     */
    @GetMapping("/my-join-requests")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<CompanyJoinRequestResponse>>> getMyJoinRequests() {
        UUID recruiterId = securityUtil.getCurrentUserId();
        List<CompanyJoinRequestResponse> response = companyService.getMyJoinRequests(recruiterId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Your join requests retrieved", response));
    }

    /**
     * DELETE /api/v1/companies/{id}/members/{memberId}
     * Owner kick member
     */
    @DeleteMapping("/{id}/members/{memberId}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Void>> removeMember(
            @PathVariable UUID id,
            @PathVariable UUID memberId) {
        UUID ownerId = securityUtil.getCurrentUserId();
        companyService.removeMember(ownerId, id, memberId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Member removed", null));
    }

    // ==================== ADMIN ENDPOINTS ====================

    /**
     * GET /api/v1/companies/admin/pending
     * Lấy danh sách company đang chờ duyệt
     */
    @GetMapping("/admin/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompanyDetailResponse>>> getPendingCompanies() {
        List<CompanyDetailResponse> response = companyService.getPendingCompanies();
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Pending companies retrieved", response));
    }

    /**
     * POST /api/v1/companies/admin/{id}/verify
     * Admin duyệt/từ chối company mới
     */
    @PostMapping("/admin/{id}/verify")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> verifyCompany(
            @PathVariable UUID id,
            @Valid @RequestBody CompanyProcessUpdateRequest request) {
        UUID currentUserId = securityUtil.getCurrentUserId();

        CompanyDetailResponse response = companyService.verifyCompany(currentUserId, id, request);
        String message = Boolean.TRUE.equals(request.getApproved()) ? "Company approved" : "Company rejected";
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), message, response));
    }

    /**
     * GET /api/v1/companies/admin/update-requests
     * Lấy danh sách update request đang chờ duyệt
     */
    @GetMapping("/admin/update-requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CompanyUpdateRequestResponse>>> getPendingUpdateRequests() {
        List<CompanyUpdateRequestResponse> response = companyService.getPendingUpdateRequests();
        return ResponseEntity
                .ok(new ApiResponse<>(HttpStatus.OK.value(), "Pending update requests retrieved", response));
    }

    /**
     * GET /api/v1/companies/admin/update-requests/{requestId}
     * Xem chi tiết update request
     */
    @GetMapping("/admin/update-requests/{requestId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyUpdateRequestResponse>> getUpdateRequestDetail(
            @PathVariable UUID requestId) {
        CompanyUpdateRequestResponse response = companyService.getUpdateRequestDetail(requestId);
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), "Update request retrieved", response));
    }

    /**
     * POST /api/v1/companies/admin/update-requests/{requestId}/process
     * Admin xử lý update request (approve/reject)
     */
    @PostMapping("/admin/update-requests/{requestId}/process")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CompanyDetailResponse>> processUpdateRequest(
            @PathVariable UUID requestId,
            @Valid @RequestBody CompanyProcessUpdateRequest request) {
        UUID adminId = securityUtil.getCurrentUserId();
        CompanyDetailResponse response = companyService.processUpdateRequest(adminId, requestId, request);
        String message = Boolean.TRUE.equals(request.getApproved()) ? "Update request approved"
                : "Update request rejected";
        return ResponseEntity.ok(new ApiResponse<>(HttpStatus.OK.value(), message, response));
    }

}