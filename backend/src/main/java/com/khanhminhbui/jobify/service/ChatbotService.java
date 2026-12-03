package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.dto.chat.ChatRequest;
import com.khanhminhbui.jobify.dto.chat.ChatResponse;

import java.util.UUID;

public interface ChatbotService {

    /**
     * Xử lý tin nhắn chatbot (Conversational RAG)
     *
     * @param request ChatRequest chứa message + sessionId
     * @param userId  UUID user (nullable nếu guest)
     * @return ChatResponse
     */
    ChatResponse chat(ChatRequest request, UUID userId);
}
