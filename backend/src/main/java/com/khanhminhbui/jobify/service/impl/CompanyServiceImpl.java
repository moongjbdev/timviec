package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.common.enums.CompanyStatus;
import com.khanhminhbui.jobify.common.enums.DocumentType;
import com.khanhminhbui.jobify.common.enums.RequestStatus;
import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.util.SlugUtils;
import com.khanhminhbui.jobify.config.MinioProperties;
import com.khanhminhbui.jobify.dto.company.req.CompanyCreateCompanyRequest;
import com.khanhminhbui.jobify.dto.company.req.CompanyJoinRequestReq;
import com.khanhminhbui.jobify.dto.company.req.CompanyProcessUpdateRequest;
import com.khanhminhbui.jobify.dto.company.req.CompanyUpdateCompanyRequest;
import com.khanhminhbui.jobify.dto.company.res.*;
import com.khanhminhbui.jobify.dto.user.res.RecruiterProfileResponse;
import com.khanhminhbui.jobify.dto.user.res.RecruiterUserResponse;
import com.khanhminhbui.jobify.entity.Company.Company;
import com.khanhminhbui.jobify.entity.Company.CompanyDocument;
import com.khanhminhbui.jobify.entity.Company.CompanyJoinRequest;
import com.khanhminhbui.jobify.entity.Company.CompanyUpdateRequest;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import com.khanhminhbui.jobify.entity.json.CompanyInfoChanges;
import com.khanhminhbui.jobify.entity.json.DocumentChange;
import com.khanhminhbui.jobify.exception.custom.BadRequestException;
import com.khanhminhbui.jobify.exception.custom.ForbiddenException;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.mapper.CompanyMapper;
import com.khanhminhbui.jobify.mapper.RecruiterMapper;
import com.khanhminhbui.jobify.repository.*;
import com.khanhminhbui.jobify.service.CompanyService;
import com.khanhminhbui.jobify.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class CompanyServiceImpl implements CompanyService {

    private final CompanyRepository companyRepository;
    private final CompanyDocumentRepository companyDocumentRepository;
    private final CompanyUpdateRequestRepository companyUpdateRequestRepository;
    private final CompanyJoinRequestRepository companyJoinRequestRepository;
    private final RecruiterUserRepository recruiterUserRepository;
    private final CoreUserRepository coreUserRepository;
    private final CompanyMapper companyMapper;
    private final RecruiterMapper recruiterMapper;
    private final FileStorageService fileStorageService;

    private final MinioProperties minioProperties;

    @Override
    @Transactional
    public CompanyDetailResponse createCompany(UUID recruiterId, CompanyCreateCompanyRequest request) {
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        // Check recruiter chưa có company
        if (recruiter.getCompany() != null) {
            throw new BadRequestException("You already belong to a company");
        }

        // Tạo company
        Company company = new Company();
        company.setName(request.getName());
        company.setSlug(SlugUtils.toUniqueSlug(request.getName()));
        company.setWebsite(request.getWebsite());
        company.setIndustry(request.getIndustry());
        company.setCompanySize(request.getCompanySize());
        company.setDescription(request.getDescription());
        company.setAddress(request.getAddress());
        company.setEmail(request.getEmail());
        company.setPhone(request.getPhone());
        company.setTaxCode(request.getTaxCode());
        company.setStatus(CompanyStatus.PENDING);
        company.setVerified(false);

        company = companyRepository.save(company);

        // Set recruiter là owner của company
        recruiter.setCompany(company);
        recruiter.setIsCompanyOwner(true);
        recruiterUserRepository.save(recruiter);

        return companyMapper.toCompanyDetailResponse(company, List.of());
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDetailResponse getCompanyDetail(UUID companyId, UUID currentUserId, boolean isAdmin) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        // Chỉ owner hoặc admin mới được xem detail
        if (!isAdmin) {
            RecruiterUser recruiter = recruiterUserRepository.findById(currentUserId).orElse(null);

            if (recruiter == null || recruiter.getCompany() == null
                    || !recruiter.getCompany().getId().equals(companyId)
                    || !Boolean.TRUE.equals(recruiter.getIsCompanyOwner())) {
                throw new ForbiddenException("Only company owner or admin can view company details");
            }
        }
        List<CompanyDocument> documents = companyDocumentRepository.findByCompanyId(companyId);

        // Check if company has pending update request
        boolean hasPendingUpdateRequest = companyUpdateRequestRepository.existsByCompanyIdAndStatus(
                companyId, RequestStatus.PENDING);

        CompanyDetailResponse response = companyMapper.toCompanyDetailResponse(company, documents,
                hasPendingUpdateRequest);

        // Add latest update request info
        CompanyUpdateRequest latestRequest = companyUpdateRequestRepository
                .findTopByCompanyIdOrderByCreatedAtDesc(companyId);
        if (latestRequest != null) {
            response.setLatestUpdateRequest(companyMapper.toUpdateRequestResponse(latestRequest));
        }

        return response;
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyResponse getCompanyPublic(String identifier) {
        Company company;

        // Check xem là UUID hay slug
        if (isValidUUID(identifier)) {
            company = companyRepository.findById(UUID.fromString(identifier))
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        } else {
            company = companyRepository.findBySlug(identifier)
                    .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        }

        return companyMapper.toCompanyResponse(company);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<CompanyResponse> searchCompanies(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Company> companies = companyRepository.findByNameContainingIgnoreCase(keyword, pageable);
        return companies.map(companyMapper::toCompanyResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyDetailResponse getMyCompany(UUID recruiterId) {
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));
        if (recruiter.getCompany() == null) {
            throw new ResourceNotFoundException("You don't belong to any company");
        }
        Company company = recruiter.getCompany();

        // Check if company has pending update request
        boolean hasPendingUpdateRequest = companyUpdateRequestRepository.existsByCompanyIdAndStatus(
                company.getId(), RequestStatus.PENDING);

        // Nếu là owner → xem full detail với documents
        if (Boolean.TRUE.equals(recruiter.getIsCompanyOwner())) {
            List<CompanyDocument> documents = companyDocumentRepository.findByCompanyId(company.getId());
            CompanyDetailResponse response = companyMapper.toCompanyDetailResponse(company, documents,
                    hasPendingUpdateRequest);

            // Get latest update request
            CompanyUpdateRequest latestRequest = companyUpdateRequestRepository
                    .findTopByCompanyIdOrderByCreatedAtDesc(company.getId());
            if (latestRequest != null) {
                response.setLatestUpdateRequest(companyMapper.toUpdateRequestResponse(latestRequest));
            }
            return response;
        }

        // Nếu không phải owner → chỉ xem basic info (không có documents)
        return companyMapper.toCompanyDetailResponse(company, List.of(), hasPendingUpdateRequest);
    }

    @Override
    @Transactional
    public CompanyDetailResponse requestUpdate(UUID recruiterId, UUID companyId, CompanyUpdateCompanyRequest request) {
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        // Chỉ owner mới được request update
        if (recruiter.getCompany() == null || !recruiter.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }

        if (!Boolean.TRUE.equals(recruiter.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can request updates");
        }

        // List để lưu các file cần xóa sau khi transaction commit
        List<String> filesToDelete = new ArrayList<>();

        // Tạo update request
        if (company.getStatus() == CompanyStatus.PENDING || company.getStatus() == CompanyStatus.REJECTED) {
            // STATUS = PENDING
            applyInfoChanges(company, request.getInfoChanges());
            applyDocumentChanges(company, request.getDocumentChanges(), recruiter, filesToDelete);
            company.setStatus(CompanyStatus.PENDING);

            companyRepository.save(company);

            // Xóa file an toàn: Lỗi MinIO không được phép làm rollback DB
            for (String path : filesToDelete) {
                try {
                    fileStorageService.deletePrivate(path);
                } catch (Exception e) {
                    log.warn("Failed to delete file on MinIO: {}", path);
                }
            }
        } else if (company.getStatus() == CompanyStatus.ACTIVE) {
            // ACTIVE: Lưu vào bảng tạm, chờ admin duyệt
            if (companyUpdateRequestRepository.existsByCompanyIdAndStatus(companyId, RequestStatus.PENDING)) {
                throw new BadRequestException("You already have a pending update request");
            }
            CompanyUpdateRequest updateRequest = new CompanyUpdateRequest();
            updateRequest.setCompany(company);
            updateRequest.setRequester(recruiter);
            updateRequest.setInfoChanges(request.getInfoChanges());
            updateRequest.setDocumentChanges(request.getDocumentChanges());
            updateRequest.setStatus(RequestStatus.PENDING);
            CompanyUpdateRequest savedRequest = companyUpdateRequestRepository.save(updateRequest);

            // Construct response immediately with the new request
            List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(companyId);
            CompanyDetailResponse response = companyMapper.toCompanyDetailResponse(company, docs, true);
            response.setLatestUpdateRequest(companyMapper.toUpdateRequestResponse(savedRequest));
            return response;
        } else {
            throw new BadRequestException("Cannot update company with status: " + company.getStatus());
        }

        // Default fall-through (for PENDING/REJECTED status update where we updated
        // company directly)
        List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(companyId);

        // Check if company has pending update request (should be false if we just
        // updated company directly)
        boolean hasPendingUpdateRequest = companyUpdateRequestRepository.existsByCompanyIdAndStatus(
                companyId, RequestStatus.PENDING);

        CompanyDetailResponse response = companyMapper.toCompanyDetailResponse(company, docs, hasPendingUpdateRequest);

        // Add latest update request info
        CompanyUpdateRequest latestRequest = companyUpdateRequestRepository
                .findTopByCompanyIdOrderByCreatedAtDesc(companyId);
        if (latestRequest != null) {
            response.setLatestUpdateRequest(companyMapper.toUpdateRequestResponse(latestRequest));
        }

        return response;
    }

    @Override
    @Transactional
    public CompanyDetailResponse updateLogo(UUID recruiterId, UUID companyId, MultipartFile logo) {
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        // Chỉ owner mới được request update
        if (recruiter.getCompany() == null || !recruiter.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }

        if (!Boolean.TRUE.equals(recruiter.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can request updates");
        }

        validateImageFile(logo);

        // Xóa logo cũ nếu có
        String oldLogo = company.getLogoUrl();

        // Upload logo mới (public bucket)
        String extension = getFileExtension(logo.getOriginalFilename());
        String filename = "logo_" + System.currentTimeMillis() + extension;
        // Upload file
        String folder = "logos/" + companyId;
        String logoUrl = fileStorageService.uploadPublic(logo, folder, filename);
        company.setLogoUrl(logoUrl);
        companyRepository.save(company);

        // Xóa file cũ sau khi save thành công
        if (oldLogo != null && !oldLogo.isEmpty()) {
            String oldPath = extractPathFromUrl(oldLogo);
            if (oldPath != null) {
                try {
                    fileStorageService.deletePublic(oldPath);
                } catch (Exception e) {
                    log.warn("Failed to delete old logo: {}", oldPath);
                }
            }
        }

        List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(companyId);
        return companyMapper.toCompanyDetailResponse(company, docs);
    }

    @Override
    @Transactional
    public CompanyDetailResponse updateBanner(UUID recruiterId, UUID companyId, MultipartFile banner) {
        // Tương tự như updateLogo
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        // Chỉ owner mới được request update
        if (recruiter.getCompany() == null || !recruiter.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }

        if (!Boolean.TRUE.equals(recruiter.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can request updates");
        }
        validateImageFile(banner);
        String oldBanner = company.getCoverImageUrl();

        String extension = getFileExtension(banner.getOriginalFilename());
        String filename = "banner_" + System.currentTimeMillis() + extension;
        // Upload file
        String folder = "banners/" + companyId;
        String bannerUrl = fileStorageService.uploadPublic(banner, folder, filename);
        company.setCoverImageUrl(bannerUrl);
        companyRepository.save(company);

        // Xóa file cũ sau khi save thành công
        if (oldBanner != null && !oldBanner.isEmpty()) {
            String oldPath = extractPathFromUrl(oldBanner);
            if (oldPath != null) {
                try {
                    fileStorageService.deletePublic(oldPath);
                } catch (Exception e) {
                    log.warn("Failed to delete old banner: {}", oldPath);
                }
            }
        }

        List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(companyId);
        return companyMapper.toCompanyDetailResponse(company, docs);
    }

    // ======================== JOIN REQUESTS ========================

    @Override
    @Transactional(readOnly = true)
    public List<RecruiterProfileResponse> getCompanyMembers(UUID recruiterId, UUID companyId, String email) {
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        // Verify recruiter is owner of this company
        if (recruiter.getCompany() == null ||
                !recruiter.getCompany().getId().equals(companyId) ||
                !Boolean.TRUE.equals(recruiter.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can view members");
        }

        List<RecruiterUser> members;
        if (email != null && !email.isBlank()) {
            members = recruiterUserRepository.findByCompanyIdAndEmailContaining(companyId, email);
        } else {
            members = recruiterUserRepository.findByCompanyId(companyId);
        }

        return members.stream()
                .map(recruiterMapper::toRecruiterProfileResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CompanyJoinRequestResponse requestJoinCompany(UUID recruiterId, UUID companyId,
            CompanyJoinRequestReq request) {
        RecruiterUser recruiter = recruiterUserRepository.findById(recruiterId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        // Check recruiter chưa có company
        if (recruiter.getCompany() != null) {
            throw new BadRequestException("You already belong to a company");
        }

        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));

        // Check company đã ACTIVE chưa
        if (company.getStatus() != CompanyStatus.ACTIVE) {
            throw new BadRequestException("Company is not active");
        }

        // Chặn spam request (đang pending ở bất cứ đâu thì không được tạo mới)
        boolean hasPendingRequestAnywhere = companyJoinRequestRepository.existsByRequesterUserIdAndStatus(recruiterId,
                RequestStatus.PENDING);
        if (hasPendingRequestAnywhere) {
            throw new BadRequestException(
                    "You already have a pending join request. Please cancel it before sending a new one.");
        }

        // Kiểm tra xem đã từng có request cũ (REJECTED/APPROVED) trong DB chưa?
        // Dùng Optional để hứng
        java.util.Optional<CompanyJoinRequest> existingRequestOpt = companyJoinRequestRepository
                .findByCompanyIdAndRequesterUserId(companyId, recruiterId);

        CompanyJoinRequest joinRequest;

        if (existingRequestOpt.isPresent()) {
            // A. Đã từng gửi request trước đây
            joinRequest = existingRequestOpt.get();

            // Nếu status cũ là APPROVED (đã là thành viên rồi - dù logic trên đã check
            // user.company nhưng check thêm cho chắc)
            if (joinRequest.getStatus() == RequestStatus.APPROVED) {
                throw new BadRequestException("You are already a member of this company");
            }

            // Nếu status cũ là REJECTED -> Cho phép tái sử dụng dòng này (UPDATE)
            // Reset lại trạng thái về PENDING
            joinRequest.setStatus(RequestStatus.PENDING);
            joinRequest.setMessage(request.getMessage());
            joinRequest.setRequestedAt(Instant.now());

            // Xóa vết người duyệt cũ (để sạch data cho request mới)
            joinRequest.setProcessedAt(null);
            joinRequest.setProcessedBy(null);
            joinRequest.setRejectionReason(null);

        } else {
            // Chưa từng gửi request bao giờ -> Tạo mới (INSERT)
            joinRequest = new CompanyJoinRequest();
            joinRequest.setCompany(company);
            joinRequest.setRequester(recruiter);
            joinRequest.setMessage(request.getMessage());
            joinRequest.setStatus(RequestStatus.PENDING);
            joinRequest.setRequestedAt(Instant.now());
        }

        joinRequest = companyJoinRequestRepository.save(joinRequest);
        return companyMapper.toJoinRequestResponse(joinRequest);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyJoinRequestResponse> getPendingJoinRequests(UUID ownerId, UUID companyId) {
        RecruiterUser owner = recruiterUserRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        // Check là owner của company
        if (owner.getCompany() == null || !owner.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }
        if (!Boolean.TRUE.equals(owner.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can view join requests");
        }

        return companyJoinRequestRepository.findByCompanyIdAndStatus(companyId, RequestStatus.PENDING)
                .stream()
                .map(companyMapper::toJoinRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CompanyJoinRequestResponse processJoinRequest(UUID ownerId, UUID companyId, UUID requestId,
            CompanyProcessUpdateRequest request) {
        RecruiterUser owner = recruiterUserRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found"));

        // Check là owner của company
        if (owner.getCompany() == null || !owner.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }
        if (!Boolean.TRUE.equals(owner.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can process join requests");
        }

        CompanyJoinRequest joinRequest = companyJoinRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Join request not found"));

        // Check request thuộc company này
        if (!joinRequest.getCompany().getId().equals(companyId)) {
            throw new BadRequestException("Request does not belong to this company");
        }

        if (joinRequest.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Request is already processed");
        }

        if (Boolean.TRUE.equals(request.getApproved())) {
            // APPROVE: Add recruiter to company
            RecruiterUser requester = joinRequest.getRequester();

            // Double check requester chưa có company
            if (requester.getCompany() != null) {
                throw new BadRequestException("Recruiter already belongs to a company");
            }

            requester.setCompany(joinRequest.getCompany());
            requester.setIsCompanyOwner(false); // Không phải owner
            recruiterUserRepository.save(requester);

            joinRequest.setStatus(RequestStatus.APPROVED);
        } else {
            // REJECT
            joinRequest.setStatus(RequestStatus.REJECTED);
            joinRequest.setRejectionReason(request.getAdminNote());
        }

        joinRequest.setProcessedAt(Instant.now());
        joinRequest.setProcessedBy(owner);
        companyJoinRequestRepository.save(joinRequest);

        return companyMapper.toJoinRequestResponse(joinRequest);
    }

    @Override
    @Transactional
    public void cancelJoinRequest(UUID recruiterId, UUID requestId) {
        CompanyJoinRequest joinRequest = companyJoinRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Join request not found"));

        // Check request thuộc về recruiter này
        if (!joinRequest.getRequester().getUserId().equals(recruiterId)) {
            throw new ForbiddenException("You can only cancel your own request");
        }

        if (joinRequest.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Can only cancel pending requests");
        }

        companyJoinRequestRepository.delete(joinRequest);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyJoinRequestResponse> getMyJoinRequests(UUID recruiterId) {
        return companyJoinRequestRepository.findByRequesterUserId(recruiterId)
                .stream()
                .map(companyMapper::toJoinRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void removeMember(UUID ownerId, UUID companyId, UUID memberId) {
        RecruiterUser owner = recruiterUserRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        // Check là owner của company
        if (owner.getCompany() == null || !owner.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }
        if (!Boolean.TRUE.equals(owner.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can remove members");
        }
        // Không được tự kick mình
        if (ownerId.equals(memberId)) {
            throw new BadRequestException("You cannot remove yourself from the company");
        }
        RecruiterUser member = recruiterUserRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found"));
        // Check member thuộc company này
        if (member.getCompany() == null || !member.getCompany().getId().equals(companyId)) {
            throw new BadRequestException("This user is not a member of your company");
        }
        // Remove member khỏi company
        member.setCompany(null);
        member.setIsCompanyOwner(false);
        recruiterUserRepository.save(member);

        var joinRequestOpt = companyJoinRequestRepository.findByCompanyIdAndRequesterUserId(companyId, memberId);

        if (joinRequestOpt.isPresent()) {
            CompanyJoinRequest request = joinRequestOpt.get();
            if (request.getStatus() == RequestStatus.APPROVED) {
                request.setStatus(RequestStatus.REJECTED);
                request.setProcessedBy(owner);
                request.setProcessedAt(Instant.now());
                request.setRejectionReason("Removed by company owner");
                companyJoinRequestRepository.save(request);
            }
        }

        log.info("Owner {} removed member {} from company {}", ownerId, memberId, companyId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<RecruiterUserResponse> getCompanyMembers(UUID ownerId, UUID companyId) {
        RecruiterUser owner = recruiterUserRepository.findById(ownerId)
                .orElseThrow(() -> new ResourceNotFoundException("Owner not found"));
        // Check là owner của company
        if (owner.getCompany() == null || !owner.getCompany().getId().equals(companyId)) {
            throw new ForbiddenException("You are not a member of this company");
        }
        if (!Boolean.TRUE.equals(owner.getIsCompanyOwner())) {
            throw new ForbiddenException("Only company owner can view member list");
        }
        return recruiterUserRepository.findByCompanyId(companyId)
                .stream()
                .map(this::toRecruiterUserResponse) // Hoặc dùng mapper
                .collect(Collectors.toList());
    }

    // ======================== ADMIN ==============
    @Override
    @Transactional(readOnly = true)
    public List<CompanyDetailResponse> getPendingCompanies() {
        return companyRepository.findByStatus(CompanyStatus.PENDING).stream()
                .map(company -> {
                    List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(company.getId());
                    return companyMapper.toCompanyDetailResponse(company, docs);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<CompanyUpdateRequestResponse> getPendingUpdateRequests() {
        return companyUpdateRequestRepository.findByStatus(RequestStatus.PENDING).stream()
                .map(companyMapper::toUpdateRequestResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public CompanyUpdateRequestResponse getUpdateRequestDetail(UUID requestId) {
        CompanyUpdateRequest request = companyUpdateRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Update request not found"));
        return companyMapper.toUpdateRequestResponse(request);
    }

    // DUYỆT CÔNG TY MỚI
    @Override
    @Transactional
    public CompanyDetailResponse verifyCompany(UUID adminId, UUID companyId, CompanyProcessUpdateRequest request) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found"));
        if (company.getStatus() != CompanyStatus.PENDING) {
            throw new BadRequestException("Company is not in pending status");
        }

        CoreUser admin = coreUserRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (Boolean.TRUE.equals(request.getApproved())) {
            company.setStatus(CompanyStatus.ACTIVE);
            company.setVerified(true);
            company.setVerifiedAt(Instant.now());
            company.setVerifiedBy(admin);
        } else {
            company.setStatus(CompanyStatus.REJECTED);
            company.setVerified(false);
            company.setRejectionReason(request.getAdminNote());
        }
        company = companyRepository.save(company);
        List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(companyId);
        return companyMapper.toCompanyDetailResponse(company, docs);
    }

    // DUYỆT YÊU CẦU CẬP NHẬT (MAINTENANCE)
    @Override
    @Transactional
    public CompanyDetailResponse processUpdateRequest(UUID adminId, UUID requestId,
            CompanyProcessUpdateRequest request) {
        CompanyUpdateRequest updateRequest = companyUpdateRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Update request not found"));

        if (updateRequest.getStatus() != RequestStatus.PENDING) {
            throw new BadRequestException("Request is already processed");
        }
        CoreUser admin = coreUserRepository.findById(adminId)
                .orElseThrow(() -> new ResourceNotFoundException("Admin not found"));

        if (admin.getRole() != UserRole.ADMIN) {
            throw new ForbiddenException("You do not have permission to process requests");
        }

        Company company = updateRequest.getCompany();

        List<String> filesToDelete = new ArrayList<>();

        if (Boolean.TRUE.equals(request.getApproved())) {
            // APPROVE: Apply changes
            applyInfoChanges(company, updateRequest.getInfoChanges());
            applyDocumentChanges(company, updateRequest.getDocumentChanges(),
                    updateRequest.getRequester(), filesToDelete);

            updateRequest.setStatus(RequestStatus.APPROVED);

            companyRepository.save(company);

            // Xóa file an toàn: Lỗi MinIO không được phép làm rollback DB
            for (String path : filesToDelete) {
                try {
                    fileStorageService.deletePrivate(path);
                } catch (Exception e) {
                    log.warn("Failed to delete file on MinIO: {}", path);
                }
            }
        } else {
            // REJECT: Xóa temp files
            cleanupTempFiles(updateRequest.getDocumentChanges());
            updateRequest.setStatus(RequestStatus.REJECTED);

        }
        updateRequest.setAdminNote(request.getAdminNote());
        updateRequest.setProcessedAt(Instant.now());
        updateRequest.setProcessedBy(admin);
        companyUpdateRequestRepository.save(updateRequest);
        List<CompanyDocument> docs = companyDocumentRepository.findByCompanyId(company.getId());
        return companyMapper.toCompanyDetailResponse(company, docs);
    }

    // ==================== HELPER METHODS ====================
    private void applyInfoChanges(Company company, CompanyInfoChanges c) {
        if (c == null)
            return;

        if (c.getName() != null && !c.getName().equals(company.getName())) {
            company.setName(c.getName());
            company.setSlug(SlugUtils.toUniqueSlug(c.getName())); // ← Update slug
        }

        if (c.getDescription() != null)
            company.setDescription(c.getDescription());
        if (c.getAddress() != null)
            company.setAddress(c.getAddress());
        if (c.getWebsite() != null)
            company.setWebsite(c.getWebsite());
        if (c.getIndustry() != null)
            company.setIndustry(c.getIndustry());
        if (c.getCompanySize() != null)
            company.setCompanySize(c.getCompanySize());
        if (c.getEmail() != null)
            company.setEmail(c.getEmail());
        if (c.getPhone() != null)
            company.setPhone(c.getPhone());
    }

    private void applyDocumentChanges(Company company, List<DocumentChange> changes, RecruiterUser requester,
            List<String> filesToDelete) {
        if (changes == null || changes.isEmpty())
            return;
        for (DocumentChange c : changes) {
            switch (c.getAction()) {
                case ADD -> {
                    if (c.getOriginalName() == null || !c.getOriginalName().toLowerCase().endsWith(".pdf")) {
                        throw new BadRequestException("Document must be PDF: " + c.getOriginalName());
                    }
                    CompanyDocument doc = new CompanyDocument();
                    doc.setCompany(company);
                    doc.setDocumentType(c.getDocumentType());
                    doc.setOriginalName(c.getOriginalName());
                    doc.setFilePath(c.getTempFilePath());
                    doc.setUploadedBy(requester);
                    doc.setFileSize(c.getFileSize() != null ? c.getFileSize() : 0L);
                    doc.setContentType(c.getContentType() != null ? c.getContentType() : "application/pdf");
                    companyDocumentRepository.save(doc);
                }
                case DELETE -> {
                    if (c.getExistingDocumentId() != null) {
                        companyDocumentRepository.findById(c.getExistingDocumentId()).ifPresent(doc -> {
                            filesToDelete.add(doc.getFilePath());
                            companyDocumentRepository.delete(doc);
                        });
                    }
                }
                case KEEP -> {
                    /* Không làm gì */ }
            }
        }
    }

    private void cleanupTempFiles(List<DocumentChange> changes) {
        if (changes == null)
            return;
        for (DocumentChange c : changes) {
            if (c.getAction() == DocumentChange.ChangeAction.ADD && c.getTempFilePath() != null) {
                try {
                    fileStorageService.deletePrivate(c.getTempFilePath());
                } catch (Exception e) {
                    log.warn("Failed to delete temp file (Rejected): {}", c.getTempFilePath());
                }
            }
        }
    }

    private boolean isValidUUID(String str) {
        try {
            UUID.fromString(str);
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg", "image/png", "image/gif", "image/webp");

    private void validateImageFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BadRequestException("File is empty");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_IMAGE_TYPES.contains(contentType)) {
            throw new BadRequestException("Only JPEG, PNG, GIF, WEBP images are allowed");
        }
        // Max 5MB for avatar
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new BadRequestException("Avatar must be less than 5MB");
        }
    }

    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return ".jpg";
        }
        return filename.substring(filename.lastIndexOf("."));
    }

    private String extractPathFromUrl(String url) {
        // http://localhost:9000/jobify-public/avatars/userId/avatar.jpg
        // → avatars/userId/avatar.jpg
        try {
            String publicBucket = minioProperties.getPublicBucket();
            int index = url.indexOf(publicBucket + "/");
            if (index != -1) {
                return url.substring(index + publicBucket.length() + 1);
            }
        } catch (Exception e) {
            // ignore
        }
        return null;
    }

    private RecruiterUserResponse toRecruiterUserResponse(RecruiterUser recruiter) {
        RecruiterUserResponse response = new RecruiterUserResponse();
        response.setId(recruiter.getUserId());
        response.setFullName(recruiter.getCoreUser().getFullName());
        response.setEmail(recruiter.getCoreUser().getEmail());
        response.setAvatarUrl(recruiter.getCoreUser().getAvatarUrl());
        response.setIsCompanyOwner(recruiter.getIsCompanyOwner());
        response.setJoinedAt(recruiter.getCreatedAt());
        return response;
    }

}