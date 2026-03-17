package com.khanhminhbui.jobify.entity.Application;

import com.khanhminhbui.jobify.entity.BaseEntity;
import com.khanhminhbui.jobify.entity.CandidateUser;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "candidate_cvs")
public class CandidateCv extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "candidate_id", nullable = false)
    private CandidateUser candidate;

    @Column(name = "original_name", nullable = false)
    private String originalName;  // Tên file gốc: "CV_NguyenVanA.pdf"

    @Column(name = "file_path", nullable = false, length = 500)
    private String filePath;  // Path trên storage

    @Column(name = "file_size")
    private Long fileSize;  // Kích thước (bytes)

    @Column(name = "content_type", length = 100)
    private String contentType;  // "application/pdf", "application/docx"

    @Column(name = "is_primary")
    private Boolean isPrimary = false;  // CV chính để ứng tuyển
}