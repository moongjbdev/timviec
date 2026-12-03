package com.khanhminhbui.jobify.service;


import com.khanhminhbui.jobify.dto.auth.req.LoginRequest;
import com.khanhminhbui.jobify.dto.auth.req.RefreshTokenRequest;
import com.khanhminhbui.jobify.dto.auth.req.RegisterRequest;
import com.khanhminhbui.jobify.dto.auth.res.LoginResponse;
import com.khanhminhbui.jobify.dto.auth.res.TokenResponse;

import java.util.UUID;

public interface AuthService {

    LoginResponse register(RegisterRequest request);

    LoginResponse login(LoginRequest request);

    TokenResponse refresh(RefreshTokenRequest request);

    void logout(RefreshTokenRequest request);

    void logoutAll(UUID userId);
}