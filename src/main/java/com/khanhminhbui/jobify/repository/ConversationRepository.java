// ConversationRepository.java
package com.khanhminhbui.jobify.repository;

import com.khanhminhbui.jobify.entity.Chat.Conversation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ConversationRepository extends JpaRepository<Conversation, UUID> {
//    List<Conversation> findByUserIdOrderByCreatedAtDesc(UUID userId);
}