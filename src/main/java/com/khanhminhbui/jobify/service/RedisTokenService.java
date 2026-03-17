package com.khanhminhbui.jobify.service;

import java.time.Instant;
import java.util.UUID;

public interface RedisTokenService {

    // ===== REFRESH TOKEN =====
    void saveRefreshToken(UUID userId, String tokenId, String email);
    boolean refreshTokenExists(UUID userId, String tokenId);
    void removeRefreshToken(UUID userId, String tokenId);
    void removeAllRefreshTokens(UUID userId);

    // ===== ACCESS TOKEN BLACKLIST =====
    void blacklistAccessToken(String jti, Instant expiresAt);
    boolean isAccessTokenBlacklisted(String jti);

    // ===== TOKEN VALID AFTER =====
    void setTokenValidAfter(UUID userId, Instant timestamp);
    Instant getTokenValidAfter(UUID userId);

    // ===== COMBINED =====
    void handleTokenReuse(UUID userId);
}
