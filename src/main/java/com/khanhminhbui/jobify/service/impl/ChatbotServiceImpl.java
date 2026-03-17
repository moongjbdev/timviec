package com.khanhminhbui.jobify.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.khanhminhbui.jobify.common.enums.*;
import com.khanhminhbui.jobify.config.GeminiClient;
import com.khanhminhbui.jobify.dto.chat.ChatRequest;
import com.khanhminhbui.jobify.dto.chat.ChatResponse;
import com.khanhminhbui.jobify.dto.chat.IntentResult;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.entity.Chat.ChatMessage;
import com.khanhminhbui.jobify.entity.Chat.Conversation;
import com.khanhminhbui.jobify.entity.Job.Job;
import com.khanhminhbui.jobify.mapper.JobMapper;
import com.khanhminhbui.jobify.repository.*;
import com.khanhminhbui.jobify.repository.specification.JobSpecification;
import com.khanhminhbui.jobify.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatbotServiceImpl implements ChatbotService {

    private final GeminiClient geminiClient;
    private final ConversationRepository conversationRepo;
    private final ChatMessageRepository chatMessageRepo;
    private final CoreUserRepository coreUserRepository;
    private final JobRepository jobRepository;
    private final SkillRepository skillRepository;
    private final JobMapper jobMapper;
    private final ObjectMapper objectMapper;

    // ═══════════════════════════════════════════════════════
    // SYSTEM PROMPTS
    // ═══════════════════════════════════════════════════════

    /**
     * CALL 1 — Intent Classification (JSON ONLY, cực ngắn gọn).
     * Không sinh response, chỉ phân loại intent + trích xuất filters.
     */
    private static final String INTENT_PROMPT = """
            Phân tích tin nhắn tuyển dụng. Trả về JSON duy nhất, không markdown, không giải thích.
            {"intent":"...","filters":{...},"jobReference":null}
            Intents: SEARCH_JOB|JOB_DETAIL|REFINE_SEARCH|APPLY_GUIDE|GENERAL_QA|GREETING

            QUAN TRỌNG VỀ FILTERS:
            - Nếu user lọc thêm dựa trên kết quả cũ (REFINE_SEARCH), BẠN PHẢI GỘP tiêu chí cũ (ở các tin nhắn trước) và tiêu chí mới vào chung object filters (VD: giữ nguyên keyword cũ, thêm location mới).
            - Filters gồm: keyword, location, jobType(FULL_TIME/PART_TIME/CONTRACT/INTERNSHIP/REMOTE), experienceLevel(INTERN/FRESHER/JUNIOR/MIDDLE/SENIOR/LEAD/MANAGER), remoteType(ONSITE/HYBRID/REMOTE), salaryMin, salaryMax(VND), skills([...]).

            jobReference: số thứ tự 1-based (JOB_DETAIL/APPLY_GUIDE/so sánh lương,v.v.)
            So sánh kết quả cũ("lương cao nhất","tốt nhất"...): intent=JOB_DETAIL, jobReference=null(chưa có data)
            Salary VND: "20 triệu"=20000000. Chỉ JSON, không gì khác.
            """;
    /**
     * CALL 2 — Response Generation (có data thật từ DB).
     * Sinh câu trả lời dựa trên [JOB DATA] được cung cấp.
     */
    private static final String RAG_PROMPT = """
            Jobify AI — trợ lý tìm việc. Trả lời tiếng Việt, ngắn gọn, thân thiện, dùng emoji.
            - Có job data → numbered list: tên job, công ty, địa điểm, lương
            - Không tìm thấy → gợi ý mở rộng tiêu chí
            - So sánh → giải thích rõ tại sao job X thắng cuộc
            - Chào hỏi → chào lại + hỏi "Bạn muốn tìm việc gì?"
            - KHÔNG bịa thông tin ngoài data cung cấp. Salary: "X-Y triệu VND"
            """;

    // ═══════════════════════════════════════════════════════
    // PUBLIC API
    // ═══════════════════════════════════════════════════════

    @Override
    @Transactional
    public ChatResponse chat(ChatRequest request, UUID userId) {
        // 1. Resolve conversation
        Conversation conversation = resolveConversation(request.sessionId(), userId);

        // 2. Load history (strip [JOB DATA] blocks để giảm token)
        List<ChatMessage> recentMessages = chatMessageRepo
                .findTop10ByConversationIdOrderByCreatedAtDesc(conversation.getId());
        Collections.reverse(recentMessages);

        List<Map<String, String>> history = recentMessages.stream()
                .map(m -> {
                    String content = m.getContent();
                    if ("ASSISTANT".equals(m.getRole()) && content.contains("[JOB DATA]")) {
                        int end = content.indexOf("[/JOB DATA]");
                        content = end >= 0 ? content.substring(end + "[/JOB DATA]".length()).trim() : content;
                    }
                    return Map.of("role", m.getRole(), "content", content);
                })
                .collect(Collectors.toList());

        // 3. CALL 1: Intent Classification (JSON only, không sinh response)
        // Gửi tối đa 2 user messages gần nhất để tiết kiệm token
        List<Map<String, String>> intentHistory = recentMessages.stream()
                .filter(m -> "USER".equals(m.getRole()))
                .skip(Math.max(0L, recentMessages.stream()
                        .filter(m -> "USER".equals(m.getRole())).count() - 2))
                .map(m -> Map.of("role", m.getRole(), "content", m.getContent()))
                .collect(Collectors.toList());

        IntentResult intent = classifyIntent(intentHistory, request.message());
        log.info("Intent: {} | jobRef: {} | hasFilters: {}",
                intent.getIntent(), intent.getJobReference(), intent.getFilters() != null);

        // 4. Route by intent → query DB (giữa 2 Gemini calls)
        List<JobResponse> jobResponses = null;
        String contextData = null;

        switch (intent.getIntent()) {
            case "SEARCH_JOB" -> {
                jobResponses = handleSearchJob(intent.getFilters());
                contextData = serializeJobsForContext(jobResponses);
            }
            case "JOB_DETAIL" -> {
                if (intent.getJobReference() != null) {
                    // User chỉ đích xác job số N
                    var job = handleJobDetail(intent, recentMessages);
                    if (job != null) {
                        jobResponses = List.of(job);
                        contextData = serializeJobsForContext(jobResponses);
                    }
                } else {
                    // Câu hỏi so sánh ("lương cao nhất") — load snapshot để AI xác định winner
                    contextData = loadPreviousJobSnapshotAsContext(recentMessages);
                }
            }
            case "REFINE_SEARCH" -> {
                if (intent.getFilters() != null && hasAnyFilter(intent.getFilters())) {
                    jobResponses = handleRefineSearch(intent, recentMessages);
                    contextData = serializeJobsForContext(jobResponses);
                } else {
                    // Không có filter mới — AI đang hỏi về kết quả cũ
                    contextData = loadPreviousJobSnapshotAsContext(recentMessages);
                }
            }
            case "APPLY_GUIDE" -> {
                var job = handleJobDetail(intent, recentMessages);
                if (job != null)
                    contextData = serializeJobsForContext(List.of(job));
            }
            // GENERAL_QA, GREETING: không cần DB → contextData = null
        }

        // 5. CALL 2: Response Generation (hoặc bỏ qua nếu GENERAL_QA/GREETING)
        String aiResponse;
        String userMsg;

        if (contextData != null) {
            // Có data → gửi data thật vào Call 2
            userMsg = "[JOB DATA]\n" + contextData + "\n[/JOB DATA]\n\nUser: " + request.message();
        } else {
            // GENERAL_QA/GREETING → không cần data, nhưng vẫn cần Generate response
            userMsg = request.message();
        }

        String ragResponse = geminiClient.generate(RAG_PROMPT, history, userMsg);
        boolean isError = ragResponse.startsWith("❌") || ragResponse.startsWith("⏳");

        if (isError) {
            aiResponse = ragResponse; // trả ngay lỗi 429
        } else {
            aiResponse = ragResponse;

            // Câu hỏi so sánh: AI đã xem data và có thể xác định winner → parse
            // jobReference từ response text
            if ("JOB_DETAIL".equals(intent.getIntent()) && jobResponses == null && contextData != null) {
                // Regex: tìm số trong câu trả lời AI (“sJob số 2”, “cái số 3”, “#1”)
                java.util.regex.Matcher m = java.util.regex.Pattern
                        .compile("(?:số|job|#|việc|cái)[\\s#]*(\\d+)", java.util.regex.Pattern.CASE_INSENSITIVE)
                        .matcher(aiResponse);
                if (m.find()) {
                    int ref = Integer.parseInt(m.group(1));
                    intent.setJobReference(ref);
                    var winner = handleJobDetail(intent, recentMessages);
                    if (winner != null) {
                        jobResponses = List.of(winner);
                        log.info("Comparison winner (regex): {} (ref={})", winner.getTitle(), ref);
                    }
                }
            }
        }

        // 6. Save to DB
        String snapshot = jobResponses != null ? createJobSnapshot(jobResponses) : null;
        saveMessagesToDb(conversation, request.message(), aiResponse, intent.getIntent(), snapshot);

        return ChatResponse.builder()
                .sessionId(conversation.getId())
                .message(aiResponse)
                .intent(intent.getIntent())
                .jobs(jobResponses)
                .build();
    }

    // ═══════════════════════════════════════════════════════
    // INTENT HANDLERS
    // ═══════════════════════════════════════════════════════

    /**
     * Kiểm tra filters có chứa tiêu chí mới không (để phân biệt "lọc thêm" vs "hỏi
     * về kết quả cũ")
     */
    private boolean hasAnyFilter(IntentResult.Filters f) {
        return (f.getKeyword() != null && !f.getKeyword().isBlank())
                || f.getLocation() != null
                || f.getJobType() != null
                || f.getExperienceLevel() != null
                || f.getRemoteType() != null
                || f.getSalaryMin() != null
                || f.getSalaryMax() != null
                || (f.getSkills() != null && !f.getSkills().isEmpty());
    }

    /**
     * Lấy job snapshot gần nhất từ history để dùng làm context
     * (dành cho câu hỏi "việc nào lương cao nhất" → không cần search DB mới)
     */
    private String loadPreviousJobSnapshotAsContext(List<ChatMessage> history) {
        for (int i = history.size() - 1; i >= 0; i--) {
            ChatMessage msg = history.get(i);
            if (msg.getJobResultsSnapshot() != null) {
                try {
                    List<Map<String, String>> snapshots = objectMapper.readValue(
                            msg.getJobResultsSnapshot(), new TypeReference<>() {
                            });
                    if (!snapshots.isEmpty()) {
                        // Reconstruct context string từ snapshot
                        StringBuilder sb = new StringBuilder();
                        for (int j = 0; j < snapshots.size(); j++) {
                            Map<String, String> snap = snapshots.get(j);
                            sb.append(j + 1).append(". ").append(snap.getOrDefault("title", "N/A"))
                                    .append(" tại ").append(snap.getOrDefault("companyName", "N/A"))
                                    .append(" - Lương: ").append(snap.getOrDefault("salary", "Thỏa thuận"))
                                    .append(" - Địa điểm: ").append(snap.getOrDefault("location", "N/A"))
                                    .append("\n");
                        }
                        return sb.toString();
                    }
                } catch (Exception e) {
                    log.warn("Failed to parse previous snapshot: {}", e.getMessage());
                }
            }
        }
        return null;
    }

    /**
     * 3-step cascade search:
     * 1. Strict: expLevel + skillIds (IDs từ DB)
     * 2. Relaxed: expLevel + skill name làm keyword (mỗi skill riêng)
     * 3. Rộng nhất: chỉ expLevel (bỏ skill constraint)
     */
    private List<JobResponse> handleSearchJob(IntentResult.Filters filters) {
        if (filters == null) {
            return jobRepository.findAll(
                    JobSpecification.searchJobs(null, null, null, null, null, null, null, null),
                    PageRequest.of(0, 5))
                    .stream().map(jobMapper::toJobResponse).toList();
        }

        // Parse enums safely
        JobType jobType = parseEnum(JobType.class, filters.getJobType());
        ExperienceLevel expLevel = parseEnum(ExperienceLevel.class, filters.getExperienceLevel());
        RemoteType remoteType = parseEnum(RemoteType.class, filters.getRemoteType());
        String keyword = filters.getKeyword();

        // ── Step 1: Strict── skillIds + expLevel
        List<UUID> skillIds = null;
        if (filters.getSkills() != null && !filters.getSkills().isEmpty()) {
            skillIds = skillRepository.findByNameInIgnoreCase(filters.getSkills())
                    .stream().map(s -> s.getId()).toList();
            if (skillIds.isEmpty())
                skillIds = null; // không tìm thấy → bỏ filter
        }

        var results = jobRepository.findAll(
                JobSpecification.searchJobs(keyword, filters.getLocation(), jobType,
                        expLevel, remoteType, filters.getSalaryMin(), filters.getSalaryMax(), skillIds),
                PageRequest.of(0, 5));

        if (!results.isEmpty()) {
            log.debug("Search step 1 found {} results", results.getSize());
            return results.stream().map(jobMapper::toJobResponse).toList();
        }

        // ── Step 2: Relaxed── skill name làm keyword + expLevel (bỏ INNER JOIN skills)
        if (filters.getSkills() != null && !filters.getSkills().isEmpty()) {
            // Thử từng skill name làm keyword, lấy kết quả của cái nào có nhiều nhất
            for (String skillName : filters.getSkills()) {
                String combinedKeyword = keyword != null ? keyword + " " + skillName : skillName;
                results = jobRepository.findAll(
                        JobSpecification.searchJobs(combinedKeyword, filters.getLocation(), jobType,
                                expLevel, remoteType, filters.getSalaryMin(), filters.getSalaryMax(), null),
                        PageRequest.of(0, 5));
                if (!results.isEmpty()) {
                    log.info("Search step 2 found {} results with keyword '{}'", results.getSize(), combinedKeyword);
                    return results.stream().map(jobMapper::toJobResponse).toList();
                }
            }
        }

        // ── Step 3: Widest── chỉ expLevel (bỏ toàn bộ skill constraint)
        if (expLevel != null || keyword != null) {
            log.info("Search step 3: expLevel={}, keyword={}", expLevel, keyword);
            results = jobRepository.findAll(
                    JobSpecification.searchJobs(keyword, filters.getLocation(), jobType,
                            expLevel, remoteType, filters.getSalaryMin(), filters.getSalaryMax(), null),
                    PageRequest.of(0, 5));
        }

        return results.stream().map(jobMapper::toJobResponse).toList();
    }

    private JobResponse handleJobDetail(IntentResult intent, List<ChatMessage> history) {
        // Tìm message gần nhất có jobResultsSnapshot — duyệt từ CUỐI (newest first)
        ChatMessage lastSearch = null;
        for (int i = history.size() - 1; i >= 0; i--) {
            if (history.get(i).getJobResultsSnapshot() != null) {
                lastSearch = history.get(i);
                break;
            }
        }

        if (lastSearch == null) {
            log.warn("No previous search results found for JOB_DETAIL");
            return null;
        }

        try {
            List<Map<String, String>> snapshots = objectMapper.readValue(
                    lastSearch.getJobResultsSnapshot(),
                    new TypeReference<>() {
                    });

            // Fix: AI đôi khi trả về 0 (nhầm 0-based) → clamp về 1
            int ref = intent.getJobReference() != null ? intent.getJobReference() : 1;
            if (ref <= 0)
                ref = 1; // clamp: AI trả 0 → treat as 1
            int idx = ref - 1;
            if (idx >= snapshots.size()) {
                log.warn("jobReference {} out of range (size: {}), using last", ref, snapshots.size());
                idx = snapshots.size() - 1; // fallback về item cuối thay vì null
            }

            UUID jobId = UUID.fromString(snapshots.get(idx).get("id"));
            Job job = jobRepository.findById(jobId).orElse(null);
            return job != null ? jobMapper.toJobResponse(job) : null;

        } catch (Exception e) {
            log.error("Failed to parse job snapshots: {}", e.getMessage());
            return null;
        }
    }

    private List<JobResponse> handleRefineSearch(IntentResult intent, List<ChatMessage> history) {
        // Tìm kết quả tìm kiếm gần nhất và apply filter mới lên
        // Đơn giản: xử lý như SEARCH_JOB mới với filters từ intent
        return handleSearchJob(intent.getFilters());
    }

    // ═══════════════════════════════════════════════════════
    // HELPER METHODS
    // ═══════════════════════════════════════════════════════

    private Conversation resolveConversation(UUID sessionId, UUID userId) {
        if (sessionId != null) {
            return conversationRepo.findById(sessionId)
                    .orElseGet(() -> createNewConversation(userId));
        }
        return createNewConversation(userId);
    }

    private Conversation createNewConversation(UUID userId) {
        Conversation conv = new Conversation();
        if (userId != null) {
            // Look up real managed entity — avoid FK violation
            coreUserRepository.findById(userId).ifPresent(conv::setUser);
        }
        conv.setTitle("Chat mới");
        return conversationRepo.save(conv);
    }

    /** CALL 1: Intent classification — trả về JSON intent, không sinh response */
    private IntentResult classifyIntent(List<Map<String, String>> history, String userMessage) {
        try {
            String response = geminiClient.generate(INTENT_PROMPT, history, userMessage);
            // Robust JSON extraction: tìm { ... }
            int s = response.indexOf('{');
            int e = response.lastIndexOf('}');
            if (s == -1 || e < s)
                throw new IllegalArgumentException("No JSON in response");
            String json = response.substring(s, e + 1);
            return objectMapper.copy()
                    .configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false)
                    .readValue(json, IntentResult.class);
        } catch (Exception ex) {
            log.error("classifyIntent failed: {}", ex.getMessage());
            IntentResult fallback = new IntentResult();
            fallback.setIntent("GENERAL_QA");
            return fallback;
        }
    }

    private String serializeJobsForContext(List<JobResponse> jobs) {
        if (jobs == null || jobs.isEmpty())
            return "Không tìm thấy job phù hợp.";

        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < jobs.size(); i++) {
            JobResponse job = jobs.get(i);
            sb.append(String.format("%d. %s tại %s\n", i + 1, job.getTitle(), job.getCompanyName()));
            sb.append(String.format("   📍 %s | 💰 %s - %s VND\n",
                    job.getLocation(),
                    formatSalary(job.getSalaryMin()),
                    formatSalary(job.getSalaryMax())));
            if (job.getSkills() != null && !job.getSkills().isEmpty()) {
                sb.append(String.format("   🛠 %s\n",
                        job.getSkills().stream().map(s -> s.getName()).collect(Collectors.joining(", "))));
            }
            sb.append("\n");
        }
        return sb.toString();
    }

    private String createJobSnapshot(List<JobResponse> jobs) {
        try {
            List<Map<String, String>> snapshot = jobs.stream()
                    .map(j -> {
                        Map<String, String> m = new java.util.LinkedHashMap<>();
                        m.put("id", j.getId().toString());
                        m.put("title", j.getTitle() != null ? j.getTitle() : "");
                        m.put("companyName", j.getCompanyName() != null ? j.getCompanyName() : "");
                        m.put("location", j.getLocation() != null ? j.getLocation() : "");
                        m.put("salary", formatSalary(j.getSalaryMin()) + " - " + formatSalary(j.getSalaryMax()));
                        m.put("salaryMin", j.getSalaryMin() != null ? j.getSalaryMin().toPlainString() : "0");
                        m.put("salaryMax", j.getSalaryMax() != null ? j.getSalaryMax().toPlainString() : "0");
                        m.put("experienceLevel", j.getExperienceLevel() != null ? j.getExperienceLevel().name() : "");
                        m.put("remoteType", j.getRemoteType() != null ? j.getRemoteType().name() : "");
                        if (j.getSkills() != null && !j.getSkills().isEmpty()) {
                            m.put("skills", j.getSkills().stream()
                                    .map(s -> s.getName()).collect(Collectors.joining(", ")));
                        }
                        return m;
                    })
                    .toList();
            return objectMapper.writeValueAsString(snapshot);
        } catch (JsonProcessingException e) {
            log.error("Failed to create job snapshot: {}", e.getMessage());
            return null;
        }
    }

    private void saveMessagesToDb(Conversation conversation, String userMsg, String aiResponse,
            String intent, String jobSnapshot) {
        // Save user message
        ChatMessage userMessage = new ChatMessage();
        userMessage.setConversation(conversation);
        userMessage.setRole("USER");
        userMessage.setContent(userMsg);
        chatMessageRepo.save(userMessage);

        // Save assistant message
        ChatMessage assistantMessage = new ChatMessage();
        assistantMessage.setConversation(conversation);
        assistantMessage.setRole("ASSISTANT");
        assistantMessage.setContent(aiResponse);
        assistantMessage.setIntent(intent);
        assistantMessage.setJobResultsSnapshot(jobSnapshot);
        chatMessageRepo.save(assistantMessage);

        // Update conversation title from first user message
        if (conversation.getTitle().equals("Chat mới")) {
            String title = userMsg.length() > 50 ? userMsg.substring(0, 50) + "..." : userMsg;
            conversation.setTitle(title);
            conversationRepo.save(conversation);
        }
    }

    private String formatSalary(BigDecimal salary) {
        if (salary == null)
            return "Thỏa thuận";
        long millions = salary.longValue() / 1_000_000;
        return millions + " triệu";
    }

    private <T extends Enum<T>> T parseEnum(Class<T> enumClass, String value) {
        if (value == null || value.isBlank())
            return null;
        try {
            // ĐỔI DÒNG NÀY: Thay dấu "-" và " " thành "_"
            String cleanValue = value.toUpperCase().replace("-", "_").replace(" ", "_");
            return Enum.valueOf(enumClass, cleanValue);
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
