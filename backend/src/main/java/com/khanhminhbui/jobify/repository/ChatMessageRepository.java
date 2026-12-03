package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Chat.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {

    // Lấy 10 tin nhắn gần nhất theo conversation (cho context window)
    List<ChatMessage> findTop10ByConversationIdOrderByCreatedAtDesc(UUID conversationId);

    // Lấy tất cả theo conversation (cho hiển thị history)
    List<ChatMessage> findByConversationIdOrderByCreatedAtAsc(UUID conversationId);
}