package com.khanhminhbui.jobify.entity.Company;

import com.khanhminhbui.jobify.common.enums.CompanyStatus;
import com.khanhminhbui.jobify.entity.BaseEntity;
import com.khanhminhbui.jobify.entity.CoreUser;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.Where;

import java.time.Instant;

@Getter
@Setter
@Entity
@Where(clause = "deleted_at IS NULL")
@Table(name = "companies")
public class Company extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(name = "logo_url", columnDefinition = "TEXT")
    private String logoUrl;


    @Column(name = "cover_image_url", columnDefinition = "TEXT")
    private String coverImageUrl;

    @Column(length = 500)
    private String website;

    @Column(length = 100)
    private String industry;

    @Column(name = "company_size", length = 50)
    private String companySize;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String address;

    private String email;

    @Column(length = 20)
    private String phone;

    @Column(name = "tax_code", length = 50)
    private String taxCode;


    // Status & Verification
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CompanyStatus status = CompanyStatus.PENDING;

    private Boolean verified = false;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    // Admin who verified
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by")
    private CoreUser verifiedBy;

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;
}