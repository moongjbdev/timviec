import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import type {
    Application,
    CreateApplicationRequest,
    UpdateApplicationStatusRequest,
    PaginatedResponse,
} from '@/types';

export const applicationsApi = {
    getMyApplications: async (page = 1, limit = 10): Promise<PaginatedResponse<Application>> => {
        const response = await apiClient.get<any>(
            API_ENDPOINTS.APPLICATIONS.MY,
            { params: { page, limit } }
        );
        return response.data.data;
    },

    getById: async (id: string): Promise<Application> => {
        const response = await apiClient.get<any>(API_ENDPOINTS.APPLICATIONS.BY_ID(id));
        return response.data.data;
    },

    getByJob: async (jobId: string): Promise<Application[]> => {
        const response = await apiClient.get<any>(API_ENDPOINTS.APPLICATIONS.BY_JOB(jobId));
        return response.data.data;
    },

    apply: async (data: CreateApplicationRequest): Promise<Application> => {
        const response = await apiClient.post<any>(
            `${API_ENDPOINTS.APPLICATIONS.BY_JOB(data.jobId)}/apply`,
            data
        );
        return response.data.data;
    },

    updateStatus: async (id: string, data: UpdateApplicationStatusRequest): Promise<Application> => {
        const response = await apiClient.patch<any>(
            API_ENDPOINTS.APPLICATIONS.BY_ID(id),
            data
        );
        return response.data.data;
    },

    withdraw: async (id: string): Promise<void> => {
        await apiClient.delete(API_ENDPOINTS.APPLICATIONS.BY_ID(id));
    },

    checkApplied: async (jobId: string): Promise<boolean> => {
        const response = await apiClient.get<any>(`${API_ENDPOINTS.APPLICATIONS.BASE}/jobs/${jobId}/check`);
        return response.data.data;
    },
};
