import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import { SavedJobResponse } from '@/types';

export const savedJobsApi = {
    // Save a job
    save: async (jobId: string): Promise<SavedJobResponse> => {
        const response = await apiClient.post<any>(`${API_ENDPOINTS.SAVED_JOBS.BASE}/${jobId}`);
        return response.data.data;
    },

    // Unsave a job
    unsave: async (jobId: string): Promise<void> => {
        await apiClient.delete(`${API_ENDPOINTS.SAVED_JOBS.BASE}/${jobId}`);
    },

    // List all saved jobs
    getAll: async (): Promise<SavedJobResponse[]> => {
        const response = await apiClient.get<any>(API_ENDPOINTS.SAVED_JOBS.BASE);
        return response.data.data;
    },

    // Check if job is saved
    checkSaved: async (jobId: string): Promise<boolean> => {
        const response = await apiClient.get<any>(`${API_ENDPOINTS.SAVED_JOBS.BASE}/${jobId}/check`);
        return response.data.data;
    },
};
