import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import type { Job, JobFilter, CreateJobRequest, UpdateJobRequest, PaginatedResponse } from '@/types';

export const jobsApi = {
    getAll: async (filter?: JobFilter): Promise<PaginatedResponse<Job>> => {
        const response = await apiClient.get<any>(API_ENDPOINTS.JOBS.BASE, {
            params: filter,
        });
        return response.data.data;
    },

    getById: async (idOrSlug: string): Promise<Job> => {
        const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(idOrSlug);
        const endpoint = isUuid ? API_ENDPOINTS.JOBS.BY_ID(idOrSlug) : API_ENDPOINTS.JOBS.BY_SLUG(idOrSlug);
        const response = await apiClient.get<any>(endpoint);
        return response.data.data;
    },

    search: async (filter: JobFilter): Promise<PaginatedResponse<Job>> => {
        const response = await apiClient.get<any>(API_ENDPOINTS.JOBS.SEARCH, {
            params: filter,
        });
        return response.data.data;
    },

    getByCompany: async (companyId: string): Promise<Job[]> => {
        const response = await apiClient.get<any>(API_ENDPOINTS.JOBS.BY_COMPANY(companyId));
        return response.data.data;
    },

    create: async (data: CreateJobRequest): Promise<Job> => {
        const response = await apiClient.post<any>(API_ENDPOINTS.JOBS.BASE, data);
        return response.data.data;
    },

    update: async (id: string, data: UpdateJobRequest): Promise<Job> => {
        const response = await apiClient.patch<any>(API_ENDPOINTS.JOBS.BY_ID(id), data);
        return response.data.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(API_ENDPOINTS.JOBS.BY_ID(id));
    },
};
