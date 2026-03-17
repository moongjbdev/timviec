package com.khanhminhbui.jobify.dto.chat;

import java.util.UUID;

public record ChatRequest(
        String message,
        UUID sessionId // null → tạo conversation mới
) {
}
