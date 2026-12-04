// Admin Types - Matching backend DTOs

// Dashboard Stats Response
export interface DashboardStatsResponse {
    // Users
    totalUsers: number;
    totalCandidates: number;
    totalRecruiters: number;
    totalAdmins: number;
    newUsersThisMonth: number;

    // Companies
    totalCompanies: number;
    verifiedCompanies: number;
    pendingCompanies: number;

    // Jobs
    totalJobs: number;
    publishedJobs: number;
    draftJobs: number;
    closedJobs: number;
    newJobsThisMonth: number;

    // Applications
    totalApplications: number;
    pendingApplications: number;
    hiredApplications: number;
    newApplicationsThisMonth: number;
}

// User Response for admin
export interface AdminUserResponse {
    id: string;
    email: string;
    fullName: string;
    phone?: string;
    avatarUrl?: string;
    role: 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
    status?: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'BANNED';
    emailVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

// Company Response for admin
export interface AdminCompanyResponse {
    id: string;
    name: string;
    logo?: string;
    logoUrl?: string;
    website?: string;
    address?: string;
    companySize?: string;
    industry?: string;
    verified: boolean;
    status?: string;
    createdAt: string;
}
