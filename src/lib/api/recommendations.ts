import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import type { Job } from '@/types';

export interface JobWithMatchScore {
    job: Job;
    similarityScore: number;
    profileMatchScore: number | null;
    matchedSkills: string[] | null;
    missingSkills: string[] | null;
}

export const recommendationsApi = {
    getSimilarJobs: async (jobId: string, limit = 5): Promise<JobWithMatchScore[]> => {
        const response = await apiClient.get<any>(
            API_ENDPOINTS.RECOMMENDATIONS.SIMILAR_JOBS(jobId),
            { params: { limit } }
        );
        return response.data.data;
    },

    getMatchScore: async (jobId: string): Promise<{ jobId: string; matchScore: number }> => {
        const response = await apiClient.get<any>(
            API_ENDPOINTS.RECOMMENDATIONS.MATCH_SCORE(jobId)
        );
        return response.data.data;
    },
};
