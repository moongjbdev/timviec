package com.khanhminhbui.jobify.dto.chat;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

/**
 * Kết quả parse từ Gemini Call #1 — Intent Classification
 */
@Getter
@Setter
public class IntentResult {
    private String intent; // SEARCH_JOB, JOB_DETAIL, REFINE_SEARCH, APPLY_GUIDE, GENERAL_QA, GREETING
    private Filters filters;
    private Integer jobReference; // vị trí job (1-based) cho JOB_DETAIL/APPLY_GUIDE
    private String question; // câu hỏi cụ thể

    @Getter
    @Setter
    public static class Filters {
        private String keyword;
        private String location;
        private String jobType; // FULL_TIME, PART_TIME, etc.
        private String experienceLevel; // INTERN, JUNIOR, MIDDLE, SENIOR, etc.
        private String remoteType; // ONSITE, HYBRID, REMOTE
        private BigDecimal salaryMin;
        private BigDecimal salaryMax;
        private List<String> skills;
    }
}
