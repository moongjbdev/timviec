import apiClient from './client';
import { API_ENDPOINTS } from '@/constants/api';
import type { Job } from '@/types';

export interface ChatResponseData {
    sessionId: string;
    message: string;
    intent: string;
    jobs: Job[] | null;
}

export const chatbotApi = {
    chat: async (message: string, sessionId?: string): Promise<ChatResponseData> => {
        const response = await apiClient.post<any>(
            API_ENDPOINTS.CHATBOT.CHAT,
            { message, sessionId }
        );
        return response.data.data;
    },
};
