package com.khanhminhbui.jobify.service.impl;

import com.khanhminhbui.jobify.service.RedisTokenService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.UUID;

/**
 * Redis Key Design:
 * - rt:{userId}   → Hash  (Refresh Tokens, mỗi field = 1 thiết bị)
 * - bl:{jti}      → String (Access Token Blacklist)
 * - tva:{userId}  → String (Token Valid After - Global Logout timestamp)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class RedisTokenServiceImpl implements RedisTokenService {

    private final StringRedisTemplate redisTemplate;

    private static final String RT_PREFIX = "rt:";
    private static final String BL_PREFIX = "bl:";
    private static final String TVA_PREFIX = "tva:";

    @Value("${jwt.refresh-token-expiration}")
    private long RT_TTL_SECONDS; // 7 ngày

    // ==================== REFRESH TOKEN (Hash) ====================

    @Override
    public void saveRefreshToken(UUID userId, String tokenId, String email) {
        String key = RT_PREFIX + userId;
        redisTemplate.opsForHash().put(key, tokenId, email);
        redisTemplate.expire(key, Duration.ofSeconds(RT_TTL_SECONDS));
    }

    @Override
    public boolean refreshTokenExists(UUID userId, String tokenId) {
        String key = RT_PREFIX + userId;
        return redisTemplate.opsForHash().hasKey(key, tokenId);
    }

    @Override
    public void removeRefreshToken(UUID userId, String tokenId) {
        String key = RT_PREFIX + userId;
        redisTemplate.opsForHash().delete(key, tokenId);
    }

    @Override
    public void removeAllRefreshTokens(UUID userId) {
        String key = RT_PREFIX + userId;
        redisTemplate.delete(key);
    }

    // ==================== ACCESS TOKEN BLACKLIST (String) ====================

    @Override
    public void blacklistAccessToken(String jti, Instant expiresAt) {
        Duration ttl = Duration.between(Instant.now(), expiresAt);
        if (ttl.isNegative() || ttl.isZero()) return;
        String key = BL_PREFIX + jti;
        redisTemplate.opsForValue().set(key, "1", ttl);
    }

    @Override
    public boolean isAccessTokenBlacklisted(String jti) {
        String key = BL_PREFIX + jti;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }

    // ==================== TOKEN VALID AFTER (String) ====================

    @Override
    public void setTokenValidAfter(UUID userId, Instant timestamp) {
        String key = TVA_PREFIX + userId;
        redisTemplate.opsForValue().set(key, timestamp.toString(), Duration.ofSeconds(RT_TTL_SECONDS));
    }

    @Override
    public Instant getTokenValidAfter(UUID userId) {
        String key = TVA_PREFIX + userId;
        String value = redisTemplate.opsForValue().get(key);
        return value != null ? Instant.parse(value) : null;
    }

    // ==================== HANDLE TOKEN REUSE ====================

    @Override
    public void handleTokenReuse(UUID userId) {
        removeAllRefreshTokens(userId);
        setTokenValidAfter(userId, Instant.now());
        log.warn("⚠️ Token reuse detected for user {}. All sessions terminated.", userId);
    }
}
