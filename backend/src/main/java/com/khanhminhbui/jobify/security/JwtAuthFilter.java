package com.khanhminhbui.jobify.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.khanhminhbui.jobify.common.api.ErrorResponse;
import com.khanhminhbui.jobify.service.RedisTokenService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.lang.NonNull;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final RedisTokenService redisTokenService; // ← THAY CoreUserRepository
    private final ObjectMapper objectMapper;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain) throws ServletException, IOException {

        var authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication instanceof JwtAuthenticationToken jwtAuth) {
            Jwt jwt = jwtAuth.getToken();

            // ★ CHECK 1: Access Token có bị blacklist không?
            String jti = jwt.getId();
            if (jti != null && redisTokenService.isAccessTokenBlacklisted(jti)) {
                handleInvalidToken(request, response, "Token has been revoked");
                return;
            }

            // ★ CHECK 2: Token Valid After (global logout / attack)
            String userIdStr = jwt.getClaim("user_id");
            if (userIdStr != null) {
                try {
                    UUID userId = UUID.fromString(userIdStr);
                    Instant tva = redisTokenService.getTokenValidAfter(userId);

                    if (tva != null) {
                        Instant tokenIssuedAt = jwt.getIssuedAt();
                        if (tokenIssuedAt != null && tokenIssuedAt.isBefore(tva)) {
                            handleInvalidToken(request, response, "Token has been invalidated");
                            return;
                        }
                    }
                } catch (IllegalArgumentException e) {
                    handleInvalidToken(request, response, "Invalid user ID in token");
                    return;
                }
            }
        }

        filterChain.doFilter(request, response);
    }

    private void handleInvalidToken(
            HttpServletRequest request,
            HttpServletResponse response,
            String message) throws IOException {
        SecurityContextHolder.clearContext();

        ErrorResponse errorResponse = new ErrorResponse();
        errorResponse.setTimestamp(new Date());
        errorResponse.setStatus(HttpStatus.UNAUTHORIZED.value());
        errorResponse.setError(HttpStatus.UNAUTHORIZED.getReasonPhrase());
        errorResponse.setMessage(message);
        errorResponse.setPath(request.getRequestURI());

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), errorResponse);
    }
}
