package com.khanhminhbui.jobify.service;

import com.khanhminhbui.jobify.common.api.PageResponse;
import com.khanhminhbui.jobify.common.enums.JobStatus;
import com.khanhminhbui.jobify.common.enums.UserStatus;
import com.khanhminhbui.jobify.dto.admin.res.DashboardStatsResponse;
import com.khanhminhbui.jobify.dto.company.res.CompanyResponse;
import com.khanhminhbui.jobify.dto.job.res.JobResponse;
import com.khanhminhbui.jobify.dto.user.res.UserResponse;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AdminService {
    PageResponse<CompanyResponse> searchCompanies(String name, Pageable pageable);

    PageResponse<UserResponse> searchUsers(String email, Pageable pageable);

    DashboardStatsResponse getDashboardStats();

    // User management
    UserResponse toggleUserStatus(UUID userId, UserStatus status);

    // Job management
    PageResponse<JobResponse> searchJobs(String keyword, JobStatus status, Pageable pageable);

    JobResponse toggleJobStatus(UUID jobId, JobStatus status);

    void deleteJob(UUID jobId);
}
