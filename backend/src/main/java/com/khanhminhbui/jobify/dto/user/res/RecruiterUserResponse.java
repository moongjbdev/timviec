package com.khanhminhbui.jobify.dto.user.res;

import lombok.Data;
import java.time.Instant;
import java.util.UUID;

@Data
public class RecruiterUserResponse {
    private UUID id;
    private String fullName;
    private String email;
    private String avatarUrl;
    private Boolean isCompanyOwner;
    private Instant joinedAt;
}