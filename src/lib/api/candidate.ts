import apiClient from './client';
import { Resume } from '@/types';

export interface UpdateProfileData {
    headline?: string;
    bio?: string;
    yearsOfExperience?: number;
    currentLevel?: string;
    location?: string;
    availabilityStatus?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    skillIds?: string[];
}

export const candidateApi = {
    // Profile
    getMyProfile: async () => {
        const response = await apiClient.get<any>('/candidates/me');
        return response.data.data;
    },
    updateProfile: async (data: UpdateProfileData) => {
        const response = await apiClient.put<any>('/candidates/me', data);
        return response.data.data;
    },
    getPublicProfile: async (id: string) => {
        const response = await apiClient.get<any>(`/candidates/${id}`);
        return response.data.data;
    },

    // CVs
    getMyCvs: async (): Promise<Resume[]> => {
        const response = await apiClient.get<any>('/candidates/me/cvs');
        return response.data.data;
    },
    uploadCv: async (file: File): Promise<Resume> => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post<any>('/candidates/me/cvs', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.data;
    },
    deleteCv: async (cvId: string): Promise<void> => {
        await apiClient.delete(`/candidates/me/cvs/${cvId}`);
    },
    setPrimaryCv: async (cvId: string): Promise<Resume> => {
        const response = await apiClient.patch<any>(`/candidates/me/cvs/${cvId}/primary`);
        return response.data.data;
    },
};
