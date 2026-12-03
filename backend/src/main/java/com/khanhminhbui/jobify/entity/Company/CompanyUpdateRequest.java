package com.khanhminhbui.jobify.entity.Company;

import com.khanhminhbui.jobify.common.enums.RequestStatus;
import com.khanhminhbui.jobify.entity.BaseEntity;
import com.khanhminhbui.jobify.entity.CoreUser;
import com.khanhminhbui.jobify.entity.RecruiterUser;
import com.khanhminhbui.jobify.entity.json.CompanyInfoChanges;
import com.khanhminhbui.jobify.entity.json.DocumentChange;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "company_update_requests")
public class CompanyUpdateRequest extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private RecruiterUser requester;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "info_changes", columnDefinition = "jsonb")
    private CompanyInfoChanges infoChanges;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "document_changes", columnDefinition = "jsonb")
    private List<DocumentChange> documentChanges;

    @Enumerated(EnumType.STRING)
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "admin_note", columnDefinition = "TEXT")
    private String adminNote;

    @Column(name = "processed_at")
    private Instant processedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "processed_by")
    private CoreUser processedBy;
}