// RefreshTokenRequest.java
// Cho chức năng refresh
package com.khanhminhbui.jobify.dto.auth.req;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RefreshTokenRequest {
    @NotBlank(message = "Refresh token is required")
    private String refreshToken;
}