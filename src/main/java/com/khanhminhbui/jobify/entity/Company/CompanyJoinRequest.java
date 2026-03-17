package com.khanhminhbui.jobify.entity.Company;

import com.khanhminhbui.jobify.common.enums.RequestStatus;
import com.khanhminhbui.jobify.entity.BaseEntity;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "company_join_requests",
        uniqueConstraints = @UniqueConstraint(columnNames = {"company_id", "requester_id"}))
public class CompanyJoinRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private RecruiterUser requester;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(columnDefinition = "TEXT")
    private String message;  // Lời nhắn khi xin join

    @Column(name = "rejection_reason", columnDefinition = "TEXT")
    private String rejectionReason;

    @Column(name = "requested_at")
    private Instant requestedAt;

    @Column(name = "processed_at")
    private Instant processedAt;

    // Owner (HR sở hưu company) xử lý request này
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "processed_by")
    private RecruiterUser processedBy;
}