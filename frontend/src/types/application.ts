// Application Types
import type { Job } from './job';
import type { User } from './auth';

export type ApplicationStatus =
    | 'PENDING'
    | 'REVIEWING'
    | 'SHORTLISTED'
    | 'INTERVIEW'
    | 'OFFERED'
    | 'ACCEPTED'
    | 'REJECTED'
    | 'WITHDRAWN';

export interface Application {
    id: string;
    jobId: string;
    job: Job;
    userId: string;
    user: User;
    resumeId?: string;
    coverLetter?: string;
    status: ApplicationStatus;
    notes?: string;
    appliedAt: string;
    updatedAt: string;
}

export interface CreateApplicationRequest {
    jobId: string;
    cvId: string;
    contactEmail: string;
    coverLetter?: string;
}

export interface UpdateApplicationStatusRequest {
    status: ApplicationStatus;
    notes?: string;
}
