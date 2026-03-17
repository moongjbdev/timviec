package com.khanhminhbui.jobify.controller;

import com.khanhminhbui.jobify.common.api.ApiResponse;
import com.khanhminhbui.jobify.dto.chat.ChatRequest;
import com.khanhminhbui.jobify.dto.chat.ChatResponse;
import com.khanhminhbui.jobify.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/chatbot")
@RequiredArgsConstructor
public class ChatbotController {

    private final ChatbotService chatbotService;

    /**
     * Gửi tin nhắn chatbot (Guest + Login đều dùng được)
     */
    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<ChatResponse>> chat(
            @RequestBody ChatRequest request,
            @AuthenticationPrincipal Jwt jwt) {

        UUID userId = null;
        if (jwt != null) {
            String userIdStr = jwt.getClaim("user_id");
            if (userIdStr != null) {
                userId = UUID.fromString(userIdStr);
            }
        }

        ChatResponse response = chatbotService.chat(request, userId);

        return ResponseEntity.ok(new ApiResponse<>(
                HttpStatus.OK.value(),
                "Chat response generated",
                response));
    }
}
