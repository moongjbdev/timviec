'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    Building2,
    MapPin,
    Users,
    Briefcase,
    Globe,
    Calendar,
    ArrowLeft,
    Loader2,
    Clock,
    DollarSign,
    ExternalLink,
} from 'lucide-react';
import apiClient from '@/lib/api/client';
import { ROUTES, getLocationLabel } from '@/constants';

interface Company {
    id: string;
    name: string;
    slug?: string;
    logoUrl?: string;
    bannerUrl?: string;
    tagline?: string;
    description?: string;
    industry?: string;
    companySize?: string;
    location?: string;
    website?: string;
    foundedYear?: number;
    status?: string;
}

interface Job {
    id: string;
    title: string;
    slug?: string;
    location?: string;
    jobType: string;
    salaryMin?: number;
    salaryMax?: number;
    createdAt: string;
}

const companySizes: Record<string, string> = {
    'STARTUP': '1-10 nhân viên',
    'SMALL': '11-50 nhân viên',
    'MEDIUM': '51-200 nhân viên',
    'LARGE': '201-500 nhân viên',
    'ENTERPRISE': '500+ nhân viên',
};

const jobTypes: Record<string, string> = {
    'FULL_TIME': 'Toàn thời gian',
    'PART_TIME': 'Bán thời gian',
    'CONTRACT': 'Hợp đồng',
    'INTERNSHIP': 'Thực tập',
};

function formatSalary(min?: number, max?: number): string {
    if (!min && !max) return 'Thỏa thuận';
    const format = (n: number) => {
        if (n >= 1000000) return `${(n / 1000000).toFixed(0)}M`;
        if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
        return n.toString();
    };
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `Từ ${format(min)}`;
    return `Đến ${format(max!)}`;
}

function timeAgo(date: string): string {
    try {
        const diff = Date.now() - new Date(date).getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        if (days === 0) return 'Hôm nay';
        if (days === 1) return 'Hôm qua';
        if (days < 7) return `${days} ngày trước`;
        if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
        return `${Math.floor(days / 30)} tháng trước`;
    } catch {
        return '';
    }
}

export default function CompanyDetailPage() {
    const params = useParams();
    const id = params.id as string;

    const [company, setCompany] = useState<Company | null>(null);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [jobsLoading, setJobsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchCompany = async () => {
            setLoading(true);
            try {
                const response = await apiClient.get(`/companies/${id}`);
                setCompany(response.data.data);
            } catch (err: any) {
                console.error('Failed to fetch company:', err);
                setError(err.response?.data?.message || 'Không tìm thấy công ty');
            } finally {
                setLoading(false);
            }
        };
        fetchCompany();
    }, [id]);

    useEffect(() => {
        if (!company?.id) return;

        const fetchJobs = async () => {
            setJobsLoading(true);
            try {
                const response = await apiClient.get(`/jobs/company/${company.id}`);
                setJobs(response.data.data || []);
            } catch (err) {
                console.error('Failed to fetch company jobs:', err);
            } finally {
                setJobsLoading(false);
            }
        };
        fetchJobs();
    }, [company?.id]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !company) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center">
                <Building2 className="h-16 w-16 text-muted-foreground/30" />
                <h2 className="mt-4 text-xl font-semibold">{error || 'Không tìm thấy công ty'}</h2>
                <Link
                    href="/companies"
                    className="mt-4 inline-flex items-center gap-2 text-primary hover:underline"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại danh sách công ty
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30">
            {/* Banner */}
            <div className="h-48 md:h-64 bg-gradient-to-r from-primary/30 to-accent/30 relative">
                {company.bannerUrl && (
                    <img
                        src={company.bannerUrl}
                        alt=""
                        className="w-full h-full object-cover"
                    />
                )}
            </div>

            <div className="container mx-auto max-w-5xl px-4">
                {/* Company Header */}
                <div className="relative -mt-16 mb-8">
                    <div className="bg-card rounded-xl border border-border p-6 shadow-lg">
                        <div className="flex flex-col md:flex-row gap-6">
                            {/* Logo */}
                            <div className="w-24 h-24 md:w-32 md:h-32 rounded-xl bg-background border-4 border-card flex items-center justify-center overflow-hidden shadow-lg shrink-0 -mt-16 md:-mt-20">
                                {company.logoUrl ? (
                                    <img
                                        src={company.logoUrl}
                                        alt={company.name}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Building2 className="h-12 w-12 text-muted-foreground" />
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1">
                                <h1 className="text-2xl md:text-3xl font-bold">{company.name}</h1>
                                {company.tagline && (
                                    <p className="text-muted-foreground mt-1">{company.tagline}</p>
                                )}

                                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4 text-sm text-muted-foreground">
                                    {company.industry && (
                                        <span className="flex items-center gap-1.5">
                                            <Briefcase className="h-4 w-4" />
                                            {company.industry}
                                        </span>
                                    )}
                                    {company.companySize && (
                                        <span className="flex items-center gap-1.5">
                                            <Users className="h-4 w-4" />
                                            {companySizes[company.companySize] || company.companySize}
                                        </span>
                                    )}
                                    {company.location && (
                                        <span className="flex items-center gap-1.5">
                                            <MapPin className="h-4 w-4" />
                                            {getLocationLabel(company.location) || company.location}
                                        </span>
                                    )}
                                    {company.foundedYear && (
                                        <span className="flex items-center gap-1.5">
                                            <Calendar className="h-4 w-4" />
                                            Thành lập {company.foundedYear}
                                        </span>
                                    )}
                                </div>

                                {company.website && (
                                    <a
                                        href={company.website.startsWith('http') ? company.website : `https://${company.website}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 mt-4 text-primary hover:underline text-sm"
                                    >
                                        <Globe className="h-4 w-4" />
                                        {company.website.replace(/^https?:\/\//, '')}
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
                    {/* About */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-card rounded-xl border border-border p-6">
                            <h2 className="text-lg font-semibold mb-4">Giới thiệu công ty</h2>
                            {company.description ? (
                                <div
                                    className="prose prose-sm max-w-none text-muted-foreground"
                                    dangerouslySetInnerHTML={{ __html: company.description }}
                                />
                            ) : (
                                <p className="text-muted-foreground">Chưa có thông tin giới thiệu.</p>
                            )}
                        </div>

                        {/* Open Jobs */}
                        <div className="bg-card rounded-xl border border-border p-6">
                            <h2 className="text-lg font-semibold mb-4">
                                Việc làm đang tuyển
                                {jobs.length > 0 && (
                                    <span className="ml-2 text-sm font-normal text-muted-foreground">
                                        ({jobs.length} vị trí)
                                    </span>
                                )}
                            </h2>

                            {jobsLoading ? (
                                <div className="flex items-center justify-center py-8">
                                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                </div>
                            ) : jobs.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    <Briefcase className="h-10 w-10 mx-auto text-muted-foreground/30 mb-2" />
                                    <p>Hiện tại không có vị trí đang tuyển</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {jobs.map((job) => (
                                        <Link
                                            key={job.id}
                                            href={ROUTES.JOB_DETAIL(job.slug || job.id)}
                                            className="block p-4 rounded-lg border border-border hover:border-primary/30 hover:bg-muted/50 transition-all"
                                        >
                                            <h3 className="font-medium hover:text-primary transition-colors">
                                                {job.title}
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
                                                {job.location && (
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3.5 w-3.5" />
                                                        {getLocationLabel(job.location) || job.location}
                                                    </span>
                                                )}
                                                <span className="flex items-center gap-1">
                                                    <Briefcase className="h-3.5 w-3.5" />
                                                    {jobTypes[job.jobType] || job.jobType}
                                                </span>
                                                <span className="flex items-center gap-1 text-primary font-medium">
                                                    <DollarSign className="h-3.5 w-3.5" />
                                                    {formatSalary(job.salaryMin, job.salaryMax)}
                                                </span>
                                                <span className="flex items-center gap-1 text-xs ml-auto">
                                                    <Clock className="h-3 w-3" />
                                                    {timeAgo(job.createdAt)}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Quick Info */}
                        <div className="bg-card rounded-xl border border-border p-6">
                            <h3 className="font-semibold mb-4">Thông tin chung</h3>
                            <dl className="space-y-4 text-sm">
                                {company.industry && (
                                    <div>
                                        <dt className="text-muted-foreground">Ngành nghề</dt>
                                        <dd className="font-medium mt-1">{company.industry}</dd>
                                    </div>
                                )}
                                {company.companySize && (
                                    <div>
                                        <dt className="text-muted-foreground">Quy mô</dt>
                                        <dd className="font-medium mt-1">{companySizes[company.companySize] || company.companySize}</dd>
                                    </div>
                                )}
                                {company.location && (
                                    <div>
                                        <dt className="text-muted-foreground">Địa điểm</dt>
                                        <dd className="font-medium mt-1">{getLocationLabel(company.location) || company.location}</dd>
                                    </div>
                                )}
                                {company.foundedYear && (
                                    <div>
                                        <dt className="text-muted-foreground">Năm thành lập</dt>
                                        <dd className="font-medium mt-1">{company.foundedYear}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>

                        {/* Back link */}
                        <Link
                            href="/companies"
                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                        >
                            <ArrowLeft className="h-4 w-4" />
                            Quay lại danh sách công ty
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
