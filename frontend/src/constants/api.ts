// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export const API_ENDPOINTS = {
    // Auth
    AUTH: {
        LOGIN: '/auth/login',
        REGISTER: '/auth/register',
        LOGOUT: '/auth/logout',
        REFRESH: '/auth/refresh',
        ME: '/auth/me',
    },
    // Users
    USERS: {
        BASE: '/users',
        BY_ID: (id: string) => `/users/${id}`,
        PROFILE: '/users/profile',
    },
    // Jobs
    JOBS: {
        BASE: '/jobs',
        BY_ID: (id: string) => `/jobs/${id}`,
        BY_SLUG: (slug: string) => `/jobs/slug/${slug}`,
        SEARCH: '/jobs/search',
        BY_COMPANY: (companyId: string) => `/jobs/company/${companyId}`,
    },
    // Companies
    COMPANIES: {
        BASE: '/companies',
        BY_ID: (id: string) => `/companies/${id}`,
    },
    // Applications
    APPLICATIONS: {
        BASE: '/applications',
        BY_ID: (id: string) => `/applications/${id}`,
        BY_JOB: (jobId: string) => `/applications/jobs/${jobId}`,
        MY: '/applications/my',
    },
    // Resumes
    RESUMES: {
        BASE: '/resumes',
        BY_ID: (id: string) => `/resumes/${id}`,
    },
    // Saved Jobs
    SAVED_JOBS: {
        BASE: '/saved-jobs',
    },
    // Recommendations
    RECOMMENDATIONS: {
        SIMILAR_JOBS: (jobId: string) => `/recommendations/jobs/${jobId}/similar`,
        MATCH_SCORE: (jobId: string) => `/recommendations/jobs/${jobId}/match-score`,
    },
    // Chatbot
    CHATBOT: {
        CHAT: '/chatbot/chat',
    },
} as const;
