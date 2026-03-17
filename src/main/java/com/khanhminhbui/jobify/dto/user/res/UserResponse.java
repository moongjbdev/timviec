// UserResponse.java
// Cho refresh hoặc API: GET /api/users/me
package com.khanhminhbui.jobify.dto.user.res;

import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class UserResponse {
    private UUID id;
    private String email;
    private String fullName;
    private String phone;
    private String avatarUrl;
    private UserRole role;
    private UserStatus status;
    private Boolean emailVerified;
}