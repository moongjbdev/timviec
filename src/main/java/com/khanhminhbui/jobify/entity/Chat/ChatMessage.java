package com.khanhminhbui.jobify.entity.Chat;

import com.khanhminhbui.jobify.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@Setter
@Entity
@Table(name = "chat_messages", indexes = {
        @Index(name = "idx_chat_msg_conversation", columnList = "conversation_id, created_at")
})
public class ChatMessage extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "conversation_id", nullable = false)
    private Conversation conversation;

    @Column(length = 20, nullable = false)
    private String role; // "USER" | "ASSISTANT"

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(length = 50)
    private String intent; // SEARCH_JOB, JOB_DETAIL, REFINE_SEARCH, APPLY_GUIDE, GENERAL_QA, GREETING

    // Snapshot kết quả tìm kiếm (cho follow-up hỏi chi tiết)
    // Format: [{"id":"uuid","title":"..","company":".."},...]
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "job_results_snapshot", columnDefinition = "jsonb")
    private String jobResultsSnapshot;
}