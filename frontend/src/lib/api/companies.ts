import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import type { Company, CreateCompanyRequest, UpdateCompanyRequest, PaginatedResponse } from '@/types';

export const companiesApi = {
    getAll: async (page = 1, limit = 10): Promise<PaginatedResponse<Company>> => {
        const response = await apiClient.get<PaginatedResponse<Company>>(API_ENDPOINTS.COMPANIES.BASE, {
            params: { page, limit },
        });
        return response.data;
    },

    getById: async (id: string): Promise<Company> => {
        const response = await apiClient.get<Company>(API_ENDPOINTS.COMPANIES.BY_ID(id));
        return response.data;
    },

    create: async (data: CreateCompanyRequest): Promise<Company> => {
        const response = await apiClient.post<Company>(API_ENDPOINTS.COMPANIES.BASE, data);
        return response.data;
    },

    update: async (id: string, data: UpdateCompanyRequest): Promise<Company> => {
        const response = await apiClient.patch<Company>(API_ENDPOINTS.COMPANIES.BY_ID(id), data);
        return response.data;
    },

    delete: async (id: string): Promise<void> => {
        await apiClient.delete(API_ENDPOINTS.COMPANIES.BY_ID(id));
    },
};
