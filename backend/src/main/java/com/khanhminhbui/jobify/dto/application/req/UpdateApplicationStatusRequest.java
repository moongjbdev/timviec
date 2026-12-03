// Recruiter chuyển trạng thái đơn (VD: Từ "Pending" -> "Interviewing" hoặc "Rejected")
package com.khanhminhbui.jobify.dto.application.req;
import com.khanhminhbui.jobify.common.enums.ApplicationStatus;
import com.khanhminhbui.jobify.common.enums.valid.EnumPattern;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateApplicationStatusRequest {
    @NotNull(message = "Status is required")
    @EnumPattern(name = "Application Status", regexp = "PENDING|REVIEWING|SHORTLISTED|INTERVIEW|OFFERED|HIRED|REJECTED")
    private ApplicationStatus status;

    private String recruiterNotes;
}