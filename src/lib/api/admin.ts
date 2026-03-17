import apiClient from './client';
import type { DashboardStatsResponse, AdminUserResponse, AdminCompanyResponse } from '@/types/admin';

// API Response wrapper
interface ApiResponse<T> {
    status: number;
    message: string;
    data: T;
}

// Paginated response
interface PageResponse<T> {
    content: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
}

// Job response for admin
export interface AdminJobResponse {
    id: string;
    title: string;
    slug: string;
    location: string;
    jobType: string;
    experienceLevel: string;
    salaryMin?: number;
    salaryMax?: number;
    status: string;
    viewsCount?: number;
    applicationsCount?: number;
    companyId?: string;
    companyName?: string;
    companyLogo?: string;
    createdAt: string;
}

// Admin API functions
export const adminApi = {
    // ========== Dashboard ==========
    getDashboardStats: async (): Promise<DashboardStatsResponse> => {
        const response = await apiClient.get<ApiResponse<DashboardStatsResponse>>('/admin/dashboard/stats');
        return response.data.data;
    },

    // ========== User Management ==========
    getUsers: async (params?: { email?: string; page?: number; size?: number }): Promise<PageResponse<AdminUserResponse>> => {
        const response = await apiClient.get<ApiResponse<PageResponse<AdminUserResponse>>>('/admin/users', { params });
        return response.data.data;
    },

    toggleUserStatus: async (userId: string, status: string): Promise<AdminUserResponse> => {
        const response = await apiClient.put<ApiResponse<AdminUserResponse>>(`/admin/users/${userId}/status`, { status });
        return response.data.data;
    },

    // ========== Company Management ==========
    getCompanies: async (params?: { name?: string; page?: number; size?: number }): Promise<PageResponse<AdminCompanyResponse>> => {
        const response = await apiClient.get<ApiResponse<PageResponse<AdminCompanyResponse>>>('/admin/companies', { params });
        return response.data.data;
    },

    // ========== Job Management ==========
    getJobs: async (params?: { keyword?: string; status?: string; page?: number; size?: number }): Promise<PageResponse<AdminJobResponse>> => {
        const response = await apiClient.get<ApiResponse<PageResponse<AdminJobResponse>>>('/admin/jobs', { params });
        return response.data.data;
    },

    toggleJobStatus: async (jobId: string, status: string): Promise<AdminJobResponse> => {
        const response = await apiClient.put<ApiResponse<AdminJobResponse>>(`/admin/jobs/${jobId}/status`, { status });
        return response.data.data;
    },

    deleteJob: async (jobId: string): Promise<void> => {
        await apiClient.delete(`/admin/jobs/${jobId}`);
    },
};

export default adminApi;
