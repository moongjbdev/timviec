// UpdateUserRequest.java - Update thông tin CoreUser (chung cho cả Candidate & Recruiter)
package com.khanhminhbui.jobify.dto.user.req;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRequest {
    @Size(max = 255, message = "Full name must not exceed 255 characters")
    private String fullName;

    @Size(max = 20, message = "Phone must not exceed 20 characters")
    private String phone;

    // Avatar upload sẽ là endpoint riêng: POST /api/users/avatar
}