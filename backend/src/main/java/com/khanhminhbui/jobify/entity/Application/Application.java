package com.khanhminhbui.jobify.entity.Application;

import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import com.khanhminhbui.jobify.entity.BaseEntity;
import com.khanhminhbui.jobify.entity.CandidateUser;
import com.khanhminhbui.jobify.entity.Job.Job;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Entity
@Table(name = "applications",
        uniqueConstraints = @UniqueConstraint(columnNames = {"job_id", "candidate_id"}))
public class Application extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private CandidateUser candidate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cv_id", nullable = false)
    private CandidateCv cv;  // CV gửi kèm

    @Column(name = "contact_email", nullable = false)
    private String contactEmail;  // Email liên hệ

    @Column(name = "cover_letter", columnDefinition = "TEXT")
    private String coverLetter;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus status = ApplicationStatus.PENDING;

    // Recruiter ghi chú nội bộ (optional)
    @Column(name = "recruiter_notes", columnDefinition = "TEXT")
    private String recruiterNotes;

    @Column(name = "applied_at")
    private Instant appliedAt;
}