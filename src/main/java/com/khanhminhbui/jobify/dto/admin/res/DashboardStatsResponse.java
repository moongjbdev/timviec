package com.khanhminhbui.jobify.dto.admin.res;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Builder
public class DashboardStatsResponse {

    // Users
    private long totalUsers;
    private long totalCandidates;
    private long totalRecruiters;
    private long totalAdmins;
    private long newUsersThisMonth;

    // Companies
    private long totalCompanies;
    private long verifiedCompanies;
    private long pendingCompanies;

    // Jobs
    private long totalJobs;
    private long publishedJobs;
    private long draftJobs;
    private long closedJobs;
    private long newJobsThisMonth;

    // Applications
    private long totalApplications;
    private long pendingApplications;
    private long hiredApplications;
    private long newApplicationsThisMonth;
}