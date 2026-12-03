package com.khanhminhbui.jobify.dto.job.res;

import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class JobWithMatchScoreResponse {
    private JobResponse job;
    private Double similarityScore; // 0-100: độ tương tự với job đang xem
    private Integer profileMatchScore; // 0-100: % phù hợp profile (null nếu chưa login)
    private List<String> matchedSkills; // Skills trùng với profile
    private List<String> missingSkills; // Skills profile còn thiếu
}
