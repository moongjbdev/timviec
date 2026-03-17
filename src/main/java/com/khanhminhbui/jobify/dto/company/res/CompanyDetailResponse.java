package com.khanhminhbui.jobify.dto.company.res;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CompanyDetailResponse extends CompanyResponse {
    private String taxCode;
    private String rejectionReason;
    private List<CompanyDocumentResponse> documents; // List giấy tờ
    private Boolean verified;
    private Boolean hasPendingUpdateRequest; // Company đang có yêu cầu update chờ duyệt
    private CompanyUpdateRequestResponse latestUpdateRequest; // Request update mới nhất (để xem lý do từ chối nếu có)
}
