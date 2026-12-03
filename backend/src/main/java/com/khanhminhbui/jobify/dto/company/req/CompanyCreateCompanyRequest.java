package com.khanhminhbui.jobify.dto.company.req;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.validator.constraints.URL;

@Getter
@Setter
public class CompanyCreateCompanyRequest {

    @NotBlank(message = "Company name is required")
    @Size(min = 2, max = 255, message = "Company name must be between 2 and 255 characters")
    private String name;

    @URL(message = "Invalid website URL")
    @Size(max = 500, message = "Website URL must not exceed 500 characters")
    private String website;

    @NotBlank(message = "Industry is required")
    @Size(max = 100, message = "Industry must not exceed 100 characters")
    private String industry;

    @NotBlank(message = "Company size is required") // VD: "10-50 employees"
    @Size(max = 50, message = "Company size must not exceed 50 characters")
    private String companySize;

    @NotBlank(message = "Description is required")
    @Size(min = 20, max = 5000, message = "Description must be between 20 and 5000 characters")
    private String description;

    @NotBlank(message = "Address is required")
    @Size(max = 500, message = "Address must not exceed 500 characters")
    private String address;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    @Size(max = 255, message = "Email must not exceed 255 characters")
    private String email;

    @NotBlank(message = "Phone is required")
    @Size(max = 20, message = "Phone must not exceed 20 characters")
    @Pattern(regexp = "^[0-9\\-\\+\\(\\)\\s]*$", message = "Phone number contains invalid characters")
    private String phone;

    @NotBlank(message = "Tax code is required")
    @Size(min = 10, max = 20, message = "Tax code must be between 10 and 20 characters")
    @Pattern(regexp = "^[0-9\\-]*$", message = "Tax code must only contain numbers and hyphens")
    private String taxCode;
}