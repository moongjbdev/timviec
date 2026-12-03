// CompanyResponse.java
// Hiển thị chi tiết công ty (Trang Company Detail).
package com.khanhminhbui.jobify.dto.company.res;

import com.khanhminhbui.jobify.common.enums.CompanyStatus;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class CompanyResponse {
    private UUID id;
    private String name;
    private String slug;
    private String logoUrl;
    private String coverImageUrl;
    private String website;
    private String industry;
    private String companySize;
    private String description;
    private String address;
    private String email;
    private String phone;
    private CompanyStatus status;
    private Boolean verified;
    private java.time.Instant createdAt;
}