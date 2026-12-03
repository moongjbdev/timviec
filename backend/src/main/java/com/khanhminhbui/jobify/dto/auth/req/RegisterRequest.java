// RegisterRequest.java
package com.khanhminhbui.jobify.dto.auth.req;

import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.enums.valid.EnumPattern;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RegisterRequest {
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    @NotBlank(message = "Full name is required")
    private String fullName;

    private String phone;

    @NotNull(message = "Role is required")
    @EnumPattern(name = "Role", regexp = "CANDIDATE|RECRUITER", message = "Invalid ROLE. Accepted values are: CANDIDATE|RECRUITER")
    private UserRole role;  // CANDIDATE hoặc RECRUITER
}