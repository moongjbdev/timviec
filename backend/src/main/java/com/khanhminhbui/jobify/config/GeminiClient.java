package com.khanhminhbui.jobify.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

@Slf4j
@Component
public class GeminiClient {

    private final GeminiProperties properties;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public GeminiClient(GeminiProperties properties, ObjectMapper objectMapper) {
        this.properties = properties;
        this.objectMapper = objectMapper;
        this.restClient = RestClient.builder()
                .baseUrl(properties.getBaseUrl())
                .build();
    }

    /**
     * Gọi Gemini API. KHÔNG retry — trả ngay khi 429 để tránh frontend timeout.
     */
    public String generate(String systemPrompt, List<Map<String, String>> conversationHistory, String userMessage) {
        String requestBodyStr = buildRequestBody(systemPrompt, conversationHistory, userMessage);
        String url = String.format("/models/%s:generateContent?key=%s",
                properties.getModel(), properties.getApiKey());

        try {
            String responseJson = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(requestBodyStr)
                    .retrieve()
                    .body(String.class);

            JsonNode responseNode = objectMapper.readTree(responseJson);
            JsonNode candidates = responseNode.path("candidates");
            if (candidates.isEmpty() || !candidates.isArray()) {
                log.warn("Gemini returned empty candidates");
                return "Xin lỗi, tôi không thể trả lời lúc này. Bạn thử lại nhé! 🙏";
            }

            return candidates.get(0)
                    .path("content").path("parts").get(0)
                    .path("text").asText();

        } catch (HttpClientErrorException.TooManyRequests e) {
            // KHÔNG retry — trả ngay để tránh timeout (ClientAbortException)
            log.warn("Gemini rate limit (429) — returning immediately without retry");
            return "⏳ AI đang bận. Bạn chờ vài giây rồi gửi lại nhé!";

        } catch (Exception e) {
            log.error("Gemini API call failed: {}", e.getMessage());
            return "❌ Lỗi kết nối AI. Vui lòng thử lại sau.";
        }
    }

    /**
     * Gọi Gemini đơn giản (không có history)
     */
    public String generate(String systemPrompt, String userMessage) {
        return generate(systemPrompt, null, userMessage);
    }

    // ═══ Private helpers ═══

    private String buildRequestBody(String systemPrompt, List<Map<String, String>> conversationHistory,
            String userMessage) {
        try {
            ObjectNode requestBody = objectMapper.createObjectNode();

            // System instruction
            ObjectNode systemInstruction = objectMapper.createObjectNode();
            ObjectNode systemPart = objectMapper.createObjectNode();
            systemPart.put("text", systemPrompt);
            systemInstruction.set("parts", objectMapper.createArrayNode().add(systemPart));
            requestBody.set("system_instruction", systemInstruction);

            // Contents: conversation history + new message
            ArrayNode contents = objectMapper.createArrayNode();

            if (conversationHistory != null) {
                for (Map<String, String> msg : conversationHistory) {
                    ObjectNode content = objectMapper.createObjectNode();
                    String role = "USER".equalsIgnoreCase(msg.get("role")) ? "user" : "model";
                    content.put("role", role);
                    ObjectNode part = objectMapper.createObjectNode();
                    part.put("text", msg.get("content"));
                    content.set("parts", objectMapper.createArrayNode().add(part));
                    contents.add(content);
                }
            }

            // Current user message
            ObjectNode userContent = objectMapper.createObjectNode();
            userContent.put("role", "user");
            ObjectNode userPart = objectMapper.createObjectNode();
            userPart.put("text", userMessage);
            userContent.set("parts", objectMapper.createArrayNode().add(userPart));
            contents.add(userContent);

            requestBody.set("contents", contents);

            // Generation config
            ObjectNode generationConfig = objectMapper.createObjectNode();
            generationConfig.put("temperature", 0.7);
            generationConfig.put("maxOutputTokens", 2048);
            requestBody.set("generationConfig", generationConfig);

            return requestBody.toString();

        } catch (Exception e) {
            throw new RuntimeException("Failed to build Gemini request body", e);
        }
    }
}
