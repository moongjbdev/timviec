import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';

export const usersApi = {
    getMyInfo: () => apiClient.get('/users/me'),
    updateProfile: (data: any) => apiClient.put('/users/me', data),
    uploadAvatar: (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return apiClient.put('/users/me/avatar', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },
    changePassword: (data: any) => apiClient.put('/users/me/password', data),
};
