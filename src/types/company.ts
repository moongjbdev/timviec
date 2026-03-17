// Company Types
export interface Company {
    id: string;
    name: string;
    slug: string;
    description?: string;
    logo?: string;
    website?: string;
    location?: string;
    industry?: string;
    size?: CompanySize;
    foundedYear?: number;
    employerId: string;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

export type CompanySize =
    | '1-10'
    | '11-50'
    | '51-200'
    | '201-500'
    | '501-1000'
    | '1000+';

export interface CreateCompanyRequest {
    name: string;
    description?: string;
    logo?: string;
    website?: string;
    location?: string;
    industry?: string;
    size?: CompanySize;
    foundedYear?: number;
}

export interface UpdateCompanyRequest extends Partial<CreateCompanyRequest> { }
