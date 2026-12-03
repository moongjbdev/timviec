package com.khanhminhbui.jobify.common.util;

import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.exception.custom.ResourceNotFoundException;
import com.khanhminhbui.jobify.repository.CoreUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
@RequiredArgsConstructor
public class SecurityUtil {

    private final CoreUserRepository coreUserRepository;

    // ======================== GET CURRENT USER ========================

    /**
     * Lấy user ID từ JWT token trong SecurityContext
     *
     * @return UUID hoặc null nếu chưa authenticated
     */
    public UUID getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || auth instanceof AnonymousAuthenticationToken) {
            return null;
        }

        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            Jwt jwt = jwtAuth.getToken();
            String userIdStr = jwt.getClaim("user_id");
            return userIdStr != null ? UUID.fromString(userIdStr) : null;
        }

        return null;
    }

    /**
     * Lấy email từ JWT token
     */
    public String getCurrentUserEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            return null;
        }

        if (auth instanceof JwtAuthenticationToken jwtAuth) {
            return jwtAuth.getToken().getSubject();
        }

        return null;
    }

    /**
     * Lấy CoreUser entity từ DB
     *
     * @throws ResourceNotFoundException nếu user không tồn tại
     */
    public CoreUser getCurrentUser() {
        UUID userId = getCurrentUserId();
        if (userId == null) {
            throw new ResourceNotFoundException("User not authenticated");
        }

        return coreUserRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    // ======================== ROLE CHECK ========================

    /**
     * Check user có role cụ thể không
     */
    public boolean hasRole(UserRole role) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            return false;
        }

        String requiredRole = "ROLE_" + role.name();

        return auth.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .anyMatch(authority -> authority.equals(requiredRole));
    }

    /**
     * Check có phải là Candidate không
     */
    public boolean isCandidate() {
        return hasRole(UserRole.CANDIDATE);
    }

    /**
     * Check có phải là Recruiter không
     */
    public boolean isRecruiter() {
        return hasRole(UserRole.RECRUITER);
    }

    /**
     * Check có phải là Admin không
     */
    public boolean isAdmin() {
        return hasRole(UserRole.ADMIN);
    }

    /**
     * Kiểm tra user hiện tại có role nào đó không
     */
    public boolean hasRole(String role) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) return false;

        return auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_" + role));
    }

    // ======================== OWNERSHIP CHECK ========================

    /**
     * Check userId có phải là current user không
     */
    public boolean isCurrentUser(UUID userId) {
        UUID currentUserId = getCurrentUserId();
        return currentUserId != null && currentUserId.equals(userId);
    }

    /**
     * Check user có được phép thao tác trên resource không
     * (Owner hoặc Admin)
     */
    public boolean canAccess(UUID ownerId) {
        return isCurrentUser(ownerId) || isAdmin();
    }
}