// ApplyJobRequest.java
// Ứng viên nộp đơn vào Job.
package com.khanhminhbui.jobify.dto.application.req;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class ApplyJobRequest {
    @NotNull(message = "CV is required")
    private UUID cvId;

    @NotBlank(message = "Contact email is required")
    @Email(message = "Invalid email format")
    private String contactEmail;

    private String coverLetter;
}