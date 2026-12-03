package com.khanhminhbui.jobify.dto.chat;

import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.List;
import java.util.UUID;

@Getter
@Setter
@Builder
public class ChatResponse {
    private UUID sessionId;
    private String message; // Câu trả lời chatbot
    private String intent; // SEARCH_JOB | JOB_DETAIL | GENERAL_QA | etc.
    private List<JobResponse> jobs; // null nếu không phải tìm việc
}
