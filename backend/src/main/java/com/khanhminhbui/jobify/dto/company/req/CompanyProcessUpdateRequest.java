// VerifyCompanyRequest.java
package com.khanhminhbui.jobify.dto.company.req;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CompanyProcessUpdateRequest {

    @NotNull(message = "Approved status is required")
    private Boolean approved;

    private String adminNote; // Lý do reject (nếu có)
}