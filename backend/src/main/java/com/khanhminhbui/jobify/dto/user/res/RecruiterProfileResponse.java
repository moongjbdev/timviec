// RecruiterProfileResponse.java
// Hiển thị hồ sơ Nhà tuyển dụng.
// JOIN với recruiter_users để lấy title, department.
// JOIN với companies để lấy tên công ty đang làm việc.
package com.khanhminhbui.jobify.dto.user.res;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class RecruiterProfileResponse {
    private UUID userId;
    private String email;
    private String fullName;
    private String phone;
    private String avatarUrl;

    private UUID companyId;
    private String companyName;
    private Boolean isCompanyOwner;
    private String jobTitle;
    private String workEmail;
    private String department;
    private Boolean verified;
}