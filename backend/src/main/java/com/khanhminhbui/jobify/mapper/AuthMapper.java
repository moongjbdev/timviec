package com.khanhminhbui.jobify.mapper;

import com.khanhminhbui.jobify.dto.auth.res.LoginResponse;
import com.khanhminhbui.jobify.dto.auth.res.TokenResponse;
import com.khanhminhbui.jobify.entity.CoreUser;
import org.springframework.stereotype.Component;

@Component
public class AuthMapper {

    public LoginResponse toLoginResponse(CoreUser user, String accessToken, String refreshToken) {
        LoginResponse response = new LoginResponse();
        response.setAccessToken(accessToken);
        response.setRefreshToken(refreshToken);
        response.setUserId(user.getId());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setAvatarUrl(user.getAvatarUrl());
        response.setRole(user.getRole());
        response.setEmailVerified(user.getEmailVerified());
        return response;
    }

    public TokenResponse toTokenResponse(String accessToken, String refreshToken) {
        TokenResponse response = new TokenResponse();
        response.setAccessToken(accessToken);
        response.setRefreshToken(refreshToken);
        return response;
    }
}