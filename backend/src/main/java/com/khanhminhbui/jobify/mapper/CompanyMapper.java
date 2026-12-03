package com.khanhminhbui.jobify.mapper;

import com.khanhminhbui.jobify.dto.company.res.*;
import com.khanhminhbui.jobify.entity.Company.Company;
import com.khanhminhbui.jobify.entity.Company.CompanyDocument;
import com.khanhminhbui.jobify.entity.Company.CompanyJoinRequest;
import com.khanhminhbui.jobify.entity.Company.CompanyUpdateRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class CompanyMapper {

    public CompanyResponse toCompanyResponse(Company company) {
        CompanyResponse response = new CompanyResponse();
        response.setId(company.getId());
        response.setName(company.getName());
        response.setSlug(company.getSlug());
        response.setLogoUrl(company.getLogoUrl());
        response.setCoverImageUrl(company.getCoverImageUrl());
        response.setWebsite(company.getWebsite());
        response.setIndustry(company.getIndustry());
        response.setCompanySize(company.getCompanySize());
        response.setDescription(company.getDescription());
        response.setAddress(company.getAddress());
        response.setEmail(company.getEmail());
        response.setPhone(company.getPhone());
        response.setStatus(company.getStatus());
        response.setVerified(company.getVerified());
        response.setCreatedAt(company.getCreatedAt());
        return response;
    }

    public CompanyDetailResponse toCompanyDetailResponse(Company company, List<CompanyDocument> documents) {
        return toCompanyDetailResponse(company, documents, false);
    }

    public CompanyDetailResponse toCompanyDetailResponse(Company company, List<CompanyDocument> documents,
            boolean hasPendingUpdateRequest) {
        CompanyDetailResponse response = new CompanyDetailResponse();
        // Copy từ CompanyResponse
        response.setId(company.getId());
        response.setName(company.getName());
        response.setSlug(company.getSlug());
        response.setLogoUrl(company.getLogoUrl());
        response.setCoverImageUrl(company.getCoverImageUrl());
        response.setWebsite(company.getWebsite());
        response.setIndustry(company.getIndustry());
        response.setCompanySize(company.getCompanySize());
        response.setDescription(company.getDescription());
        response.setAddress(company.getAddress());
        response.setEmail(company.getEmail());
        response.setPhone(company.getPhone());
        response.setStatus(company.getStatus());
        response.setVerified(company.getVerified());
        response.setCreatedAt(company.getCreatedAt());
        // Detail fields
        response.setTaxCode(company.getTaxCode());
        response.setRejectionReason(company.getRejectionReason());
        response.setDocuments(documents.stream()
                .map(this::toDocumentResponse)
                .collect(Collectors.toList()));
        response.setHasPendingUpdateRequest(hasPendingUpdateRequest);
        return response;
    }

    public CompanyDocumentResponse toDocumentResponse(CompanyDocument doc) {
        CompanyDocumentResponse response = new CompanyDocumentResponse();
        response.setId(doc.getId());
        response.setDocumentType(doc.getDocumentType());
        response.setOriginalName(doc.getOriginalName());
        response.setFilePath(doc.getFilePath());
        response.setFileSize(doc.getFileSize());
        response.setContentType(doc.getContentType());
        return response;
    }

    // Thêm vào CompanyMapper.java
    public CompanyDocumentResponse toDocumentResponse(CompanyDocument document, String downloadUrl) {
        CompanyDocumentResponse response = new CompanyDocumentResponse();
        response.setId(document.getId());
        response.setDocumentType(document.getDocumentType());
        response.setOriginalName(document.getOriginalName());
        response.setFilePath(document.getFilePath());
        response.setFileSize(document.getFileSize());
        response.setContentType(document.getContentType());
        response.setDownloadUrl(downloadUrl);
        response.setCreatedAt(document.getCreatedAt());
        return response;
    }

    public CompanyUpdateRequestResponse toUpdateRequestResponse(CompanyUpdateRequest entity) {
        if (entity == null) {
            return null;
        }

        CompanyUpdateRequestResponse response = new CompanyUpdateRequestResponse();

        // 1. Các trường cơ bản
        response.setId(entity.getId());
        response.setStatus(entity.getStatus());
        response.setAdminNote(entity.getAdminNote());
        response.setCreatedAt(entity.getCreatedAt());
        response.setProcessedAt(entity.getProcessedAt());

        // 2. Các trường JSON (Giữ nguyên)
        response.setInfoChanges(entity.getInfoChanges());
        response.setDocumentChanges(entity.getDocumentChanges());

        // 3. Map thông tin Company (Lấy ID và Name)
        if (entity.getCompany() != null) {
            response.setCompanyId(entity.getCompany().getId());
            response.setCompanyName(entity.getCompany().getName());
        }

        // 4. Map thông tin Requester (Lấy ID và Tên thật từ CoreUser)
        if (entity.getRequester() != null) {
            response.setRequesterId(entity.getRequester().getUserId());

            // Cần chui vào CoreUser để lấy FullName
            if (entity.getRequester().getCoreUser() != null) {
                response.setRequesterName(entity.getRequester().getCoreUser().getFullName());
            }
        }

        return response;
    }

    // Thêm vào CompanyMapper.java

    public CompanyJoinRequestResponse toJoinRequestResponse(CompanyJoinRequest request) {
        CompanyJoinRequestResponse response = new CompanyJoinRequestResponse();
        response.setId(request.getId());
        response.setCompanyId(request.getCompany().getId());
        response.setCompanyName(request.getCompany().getName());
        response.setRecruiterId(request.getRequester().getUserId());
        response.setRecruiterName(request.getRequester().getCoreUser().getFullName());
        response.setRecruiterEmail(request.getRequester().getCoreUser().getEmail());
        response.setMessage(request.getMessage());
        response.setStatus(request.getStatus());
        response.setRejectionReason(request.getRejectionReason());
        response.setRequestedAt(request.getRequestedAt());
        return response;
    }

}