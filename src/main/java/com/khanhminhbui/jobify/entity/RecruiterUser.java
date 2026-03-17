package com.khanhminhbui.jobify.entity;

import com.khanhminhbui.jobify.entity.Company.Company;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "recruiter_users")
@Getter
@Setter
@EntityListeners(AuditingEntityListener.class)
public class RecruiterUser {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "user_id")
    private CoreUser coreUser;

    // N:1 với Company (nullable - recruiter có thể chưa join công ty nào)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "is_company_owner")
    private Boolean isCompanyOwner = false;

    @Column(name = "job_title")
    private String jobTitle;

    @Column(name = "work_email")
    private String workEmail;

    @Column(length = 100)
    private String department;

    // Verification info
    private Boolean verified = false;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    //Who verified this recruiter
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by")
    private CoreUser verifiedBy;

    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private Instant updatedAt;

}