import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import type {
    LoginRequest,
    RegisterRequest,
    LoginResponse,
    TokenResponse,
    RefreshTokenRequest,
    ApiResponse,
} from '@/types';

export const authApi = {
    login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
        const response = await apiClient.post<ApiResponse<LoginResponse>>(
            API_ENDPOINTS.AUTH.LOGIN,
            data
        );
        return response.data;
    },

    register: async (data: RegisterRequest): Promise<ApiResponse<LoginResponse>> => {
        const response = await apiClient.post<ApiResponse<LoginResponse>>(
            API_ENDPOINTS.AUTH.REGISTER,
            data
        );
        return response.data;
    },

    refresh: async (data: RefreshTokenRequest): Promise<ApiResponse<TokenResponse>> => {
        const response = await apiClient.post<ApiResponse<TokenResponse>>(
            API_ENDPOINTS.AUTH.REFRESH,
            data
        );
        return response.data;
    },

    logout: async (data: RefreshTokenRequest): Promise<ApiResponse<null>> => {
        const response = await apiClient.post<ApiResponse<null>>(
            API_ENDPOINTS.AUTH.LOGOUT,
            data
        );
        return response.data;
    },

    logoutAll: async (): Promise<ApiResponse<null>> => {
        const response = await apiClient.post<ApiResponse<null>>('/auth/logout-all');
        return response.data;
    },
};
