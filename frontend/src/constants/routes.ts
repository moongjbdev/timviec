// Application Routes
export const ROUTES = {
    // Public
    HOME: '/',
    JOBS: '/jobs',
    JOB_DETAIL: (id: string) => `/jobs/${id}`,
    COMPANIES: '/companies',
    COMPANY_DETAIL: (id: string) => `/companies/${id}`,

    // Auth
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',

    // Dashboard (Protected - Candidate)
    DASHBOARD: '/dashboard',
    PROFILE: '/dashboard/profile',
    APPLICATIONS: '/dashboard/applications',
    SAVED_JOBS: '/dashboard/saved-jobs',

    // Employer Dashboard (Protected - Recruiter)
    EMPLOYER: {
        DASHBOARD: '/employer',
        JOBS: '/employer/jobs',
        NEW_JOB: '/employer/jobs/new',
        POST_JOB: '/employer/jobs/new',
        EDIT_JOB: (id: string) => `/employer/jobs/${id}/edit`,
        JOB_APPLICATIONS: (id: string) => `/employer/jobs/${id}/applications`,
        APPLICATIONS: '/employer/applications',
        COMPANY: '/employer/company',
    },

    // Admin Dashboard (Protected - Admin only)
    ADMIN: {
        DASHBOARD: '/admin',
        USERS: '/admin/users',
        COMPANIES: '/admin/companies',
        JOBS: '/admin/jobs',
        SETTINGS: '/admin/settings',
    },
} as const;
