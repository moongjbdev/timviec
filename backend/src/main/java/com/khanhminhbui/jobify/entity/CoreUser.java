package com.khanhminhbui.jobify.entity;

import com.khanhminhbui.jobify.common.enums.UserRole;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Where;


@Getter
@Setter
@Entity
@Where(clause = "deleted_at IS NULL")
@Table(name = "core_users", indexes = {
        @Index(name = "idx_core_users_email", columnList = "email")
})
public class CoreUser extends BaseEntity {

    @Column(nullable = false, unique = true)
    private String email;

    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(length = 20)
    private String phone;

    @Column(name = "avatar_url", columnDefinition = "TEXT")
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserStatus status = UserStatus.ACTIVE;

    @Column(name = "email_verified")
    private Boolean emailVerified = false;

}