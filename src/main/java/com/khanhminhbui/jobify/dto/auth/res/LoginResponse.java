// LoginResponse.java - Trả về CẢ token + user info
package com.khanhminhbui.jobify.dto.auth.res;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.khanhminhbui.jobify.common.enums.UserRole;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class LoginResponse {
    @JsonProperty("access_token")
    private String accessToken;

    @JsonProperty("refresh_token")
    private String refreshToken;

    private UUID userId;
    private String email;
    private String fullName;
    private String avatarUrl;
    private UserRole role;
    private Boolean emailVerified;
}