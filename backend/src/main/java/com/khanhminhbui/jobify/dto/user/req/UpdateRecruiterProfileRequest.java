// UpdateRecruiterProfileRequest.java
package com.khanhminhbui.jobify.dto.user.req;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateRecruiterProfileRequest {
    @Size(max = 255, message = "Job title must not exceed 255 characters")
    private String jobTitle;
    @Email(message = "Invalid work email format")
    private String workEmail;
    @Size(max = 100, message = "Department must not exceed 100 characters")
    private String department;
}