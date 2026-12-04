// Job Types
import type { Company } from './company';

export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'REMOTE';
export type JobLevel = 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MIDDLE' | 'SENIOR' | 'LEADER' | 'MANAGER';
export type JobStatus = 'DRAFT' | 'ACTIVE' | 'PAUSED' | 'CLOSED' | 'EXPIRED';

export interface Job {
    id: string;
    title: string;
    slug: string;
    description: string;
    requirements?: string;
    responsibilities?: string;
    benefits?: string;
    location: string;

    jobType: JobType; // Changed from type
    experienceLevel: JobLevel; // Changed from level
    remoteType?: string; // Added

    salaryMin?: number;
    salaryMax?: number;
    salaryNegotiable?: boolean;
    salaryCurrency?: string;

    skills: any[]; // Update specific type if needed, backend sends SkillResponse[]

    // Company info flattened
    companyId: string;
    companyName: string;
    companyLogo?: string;

    status: JobStatus;
    deadline?: string;

    viewsCount: number; // Changed from viewCount
    applicationsCount: number; // Changed from applicationCount

    createdAt: string;
    updatedAt?: string;
}

export interface CreateJobRequest {
    title: string;
    description: string;
    requirements?: string;
    benefits?: string;
    location: string;
    type: JobType;
    level: JobLevel;
    salaryMin?: number;
    salaryMax?: number;
    salaryNegotiable?: boolean;
    skills?: string[];
    applicationDeadline?: string;
}

export interface UpdateJobRequest extends Partial<CreateJobRequest> {
    status?: JobStatus;
}

export interface JobFilter {
    keyword?: string;
    location?: string;
    type?: JobType;
    level?: JobLevel;
    salaryMin?: number;
    salaryMax?: number;
    companyId?: string;
    skills?: string[];
    page?: number;
    limit?: number;
    sortBy?: 'createdAt' | 'salary' | 'viewCount';
    sortOrder?: 'asc' | 'desc';
}

export interface SavedJobResponse {
    savedJobId: string;
    savedAt: string;

    jobId: string;
    jobTitle: string;
    jobSlug: string;
    location: string;
    jobType: JobType;
    experienceLevel: JobLevel;
    remoteType?: string;
    salaryMin?: number;
    salaryMax?: number;
    salaryCurrency?: string;
    deadline?: string;

    companyId: string;
    companyName: string;
    companyLogo?: string;
}
