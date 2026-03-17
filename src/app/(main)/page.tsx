'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Briefcase, Search, Building2, Users, ArrowRight, MapPin, TrendingUp, Clock, ChevronRight, ChevronDown } from 'lucide-react';
import { ROUTES, VIETNAM_LOCATIONS, getLocationLabel } from '@/constants';
import apiClient from '@/lib/api/client';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

interface Job {
    id: string;
    title: string;
    slug: string;
    companyName: string;
    companyLogo?: string;
    location: string;
    salaryMin?: number;
    salaryMax?: number;
    createdAt: string;
    jobType: string;
}

interface Company {
    id: string;
    name: string;
    slug: string;
    logoUrl?: string;
    tagline?: string;
    jobCount?: number;
}

const formatSalary = (min?: number, max?: number) => {
    if (!min && !max) return 'Thỏa thuận';
    const format = (n: number) => {
        if (n >= 1000000) return `${(n / 1000000).toFixed(0)}M`;
        if (n >= 1000) return `${(n / 1000).toFixed(0)}K`;
        return n.toString();
    };
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `Từ ${format(min)}`;
    return `Đến ${format(max!)}`;
};

const timeAgo = (date: string) => {
    try {
        return formatDistanceToNow(new Date(date), { addSuffix: true, locale: vi });
    } catch {
        return '';
    }
};

// Custom Location Dropdown Component
function LocationDropdown({ value, onChange }: { value: string; onChange: (value: string) => void }) {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedLabel = value ? getLocationLabel(value) : 'Tất cả địa điểm';

    return (
        <div ref={dropdownRef} className="md:w-64 relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none z-10" />
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full h-12 pl-12 pr-10 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring text-left cursor-pointer"
            >
                <span className={value ? 'text-foreground' : 'text-muted-foreground'}>
                    {selectedLabel}
                </span>
            </button>
            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />

            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-xl z-[100] overflow-hidden p-1">
                    <div className="max-h-[300px] overflow-y-auto">
                        <button
                            type="button"
                            onClick={() => { onChange(''); setIsOpen(false); }}
                            className={`w-full px-4 py-2.5 text-left text-sm hover:bg-muted transition-colors ${!value ? 'bg-primary/10 text-primary font-medium' : ''}`}
                        >
                            Tất cả địa điểm
                        </button>
                        {VIETNAM_LOCATIONS.map((loc) => (
                            <button
                                key={loc.value}
                                type="button"
                                onClick={() => { onChange(loc.value); setIsOpen(false); }}
                                className={`w-full px-4 py-2.5 text-left text-sm hover:bg-muted transition-colors ${value === loc.value ? 'bg-primary/10 text-primary font-medium' : ''}`}
                            >
                                {loc.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function HomePage() {
    const router = useRouter();
    const [keyword, setKeyword] = useState('');
    const [location, setLocation] = useState('');
    const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
    const [topCompanies, setTopCompanies] = useState<Company[]>([]);
    const [stats, setStats] = useState({ jobs: 0, companies: 0, candidates: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch featured jobs
                const jobsRes = await apiClient.get('/jobs/search', {
                    params: { size: 6 }
                });
                setFeaturedJobs(jobsRes.data.data?.content || []);

                // Fetch top companies
                const companiesRes = await apiClient.get('/companies', {
                    params: { size: 6 }
                });
                setTopCompanies(companiesRes.data.data?.content || []);

                // TODO: Fetch real stats when API available
                setStats({
                    jobs: jobsRes.data.data?.totalElements || 0,
                    companies: companiesRes.data.data?.totalElements || 0,
                    candidates: 10000
                });
            } catch (error) {
                console.error('Failed to fetch home data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (keyword) params.set('keyword', keyword);
        if (location) params.set('location', location);
        router.push(`${ROUTES.JOBS}?${params.toString()}`);
    };

    return (
        <div className="flex flex-col">
            {/* Hero Section */}
            <section className="relative py-12 lg:py-20">
                {/* Background gradient */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/5" />

                {/* Decorative elements */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
                <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

                <div className="container mx-auto px-4 relative">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
                            Tìm <span className="text-gradient bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">công việc mơ ước</span> của bạn
                        </h1>
                        <p className="text-xl text-muted-foreground mb-10">
                            Khám phá hàng ngàn cơ hội việc làm từ các công ty hàng đầu.
                            Bắt đầu hành trình sự nghiệp của bạn ngay hôm nay.
                        </p>

                        {/* Search Box */}
                        <form onSubmit={handleSearch} className="bg-card border border-border rounded-2xl p-3 shadow-xl">
                            <div className="flex flex-col md:flex-row gap-3">
                                {/* Keyword Input */}
                                <div className="flex-1 relative">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                    <input
                                        type="text"
                                        value={keyword}
                                        onChange={(e) => setKeyword(e.target.value)}
                                        placeholder="Tìm kiếm vị trí, kỹ năng, công ty..."
                                        className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    />
                                </div>

                                {/* Location Select - Custom Dropdown */}
                                <LocationDropdown
                                    value={location}
                                    onChange={setLocation}
                                />

                                {/* Search Button */}
                                <button
                                    type="submit"
                                    className="h-12 px-8 inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                                >
                                    <Search className="h-5 w-5 md:mr-2" />
                                    <span className="hidden md:inline">Tìm việc</span>
                                </button>
                            </div>
                        </form>

                        {/* Quick Stats */}
                        <div className="flex items-center justify-center gap-8 mt-8 text-sm text-muted-foreground">
                            <div className="flex items-center gap-2">
                                <Briefcase className="h-4 w-4 text-primary" />
                                <span><strong className="text-foreground">{stats.jobs.toLocaleString()}</strong> việc làm</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Building2 className="h-4 w-4 text-primary" />
                                <span><strong className="text-foreground">{stats.companies.toLocaleString()}</strong> công ty</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Featured Jobs Section */}
            <section className="py-10 bg-muted/30">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold">Việc làm mới nhất</h2>
                            <p className="text-muted-foreground">Cơ hội việc làm hot nhất đang chờ bạn</p>
                        </div>
                        <Link
                            href={ROUTES.JOBS}
                            className="hidden md:flex items-center gap-2 text-primary hover:underline font-medium"
                        >
                            Xem tất cả
                            <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-card border border-border rounded-xl p-5 animate-pulse">
                                    <div className="flex gap-4">
                                        <div className="w-12 h-12 bg-muted rounded-lg" />
                                        <div className="flex-1">
                                            <div className="h-5 bg-muted rounded w-3/4 mb-2" />
                                            <div className="h-4 bg-muted rounded w-1/2" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {featuredJobs.map((job) => (
                                <Link
                                    key={job.id}
                                    href={`/jobs/${job.slug || job.id}`}
                                    className="group relative bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl hover:border-primary/40 transition-all duration-300"
                                >
                                    {/* Gradient accent top */}
                                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/80 to-accent opacity-0 group-hover:opacity-100 transition-opacity" />

                                    <div className="p-5">
                                        {/* Header with logo and company */}
                                        <div className="flex items-start gap-4">
                                            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center overflow-hidden shrink-0 ring-2 ring-border group-hover:ring-primary/30 transition-all">
                                                {job.companyLogo ? (
                                                    <img src={job.companyLogo} alt={job.companyName} className="w-full h-full object-cover" />
                                                ) : (
                                                    <Building2 className="h-7 w-7 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="font-semibold text-base leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                                                    {job.title}
                                                </h3>
                                                <p className="text-sm text-muted-foreground mt-1 truncate">{job.companyName}</p>
                                            </div>
                                        </div>

                                        {/* Info row */}
                                        <div className="flex items-center gap-3 mt-4 text-sm text-muted-foreground">
                                            <span className="flex items-center gap-1.5">
                                                <MapPin className="h-4 w-4" />
                                                <span className="truncate max-w-[100px]">{getLocationLabel(job.location) || job.location || 'Việt Nam'}</span>
                                            </span>
                                            <span className="w-1 h-1 rounded-full bg-border" />
                                            <span className="flex items-center gap-1">
                                                <Clock className="h-3.5 w-3.5" />
                                                {timeAgo(job.createdAt)}
                                            </span>
                                        </div>

                                        {/* Footer with salary and job type */}
                                        <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/50">
                                            <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-semibold">
                                                {formatSalary(job.salaryMin, job.salaryMax)}
                                            </span>
                                            <span className="text-xs px-2.5 py-1 bg-muted rounded-full text-muted-foreground font-medium">
                                                {job.jobType === 'FULL_TIME' ? 'Toàn thời gian' :
                                                    job.jobType === 'PART_TIME' ? 'Bán thời gian' :
                                                        job.jobType === 'CONTRACT' ? 'Hợp đồng' :
                                                            job.jobType === 'INTERNSHIP' ? 'Thực tập' : job.jobType}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}

                    <div className="mt-8 text-center md:hidden">
                        <Link
                            href={ROUTES.JOBS}
                            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                        >
                            Xem tất cả việc làm
                            <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Top Companies Section */}
            <section className="py-10">
                <div className="container mx-auto px-4 max-w-6xl">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h2 className="text-2xl font-bold">Công ty nổi bật</h2>
                            <p className="text-muted-foreground">Các nhà tuyển dụng hàng đầu trên Jobify</p>
                        </div>
                        <Link
                            href={ROUTES.COMPANIES || '/companies'}
                            className="hidden md:flex items-center gap-2 text-primary hover:underline font-medium"
                        >
                            Xem tất cả
                            <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {[...Array(6)].map((_, i) => (
                                <div key={i} className="bg-card border border-border rounded-xl p-6 animate-pulse">
                                    <div className="w-16 h-16 bg-muted rounded-lg mx-auto mb-3" />
                                    <div className="h-4 bg-muted rounded w-3/4 mx-auto" />
                                </div>
                            ))}
                        </div>
                    ) : topCompanies.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {topCompanies.map((company) => (
                                <Link
                                    key={company.id}
                                    href={`/companies/${company.slug || company.id}`}
                                    className="group bg-card border border-border rounded-xl p-6 text-center hover:shadow-lg hover:border-primary/30 transition-all"
                                >
                                    <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center overflow-hidden mx-auto mb-3">
                                        {company.logoUrl ? (
                                            <img src={company.logoUrl} alt={company.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <Building2 className="h-8 w-8 text-muted-foreground" />
                                        )}
                                    </div>
                                    <h3 className="font-medium truncate group-hover:text-primary transition-colors">
                                        {company.name}
                                    </h3>
                                    {company.jobCount !== undefined && company.jobCount > 0 && (
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {company.jobCount} việc làm
                                        </p>
                                    )}
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 text-muted-foreground">
                            Chưa có công ty nào
                        </div>
                    )}

                    <div className="mt-8 text-center md:hidden">
                        <Link
                            href={ROUTES.COMPANIES || '/companies'}
                            className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                        >
                            Xem tất cả công ty
                            <ChevronRight className="h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-12 bg-gradient-to-br from-primary/10 via-background to-accent/10">
                <div className="container mx-auto px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-3xl font-bold mb-4">
                            Bạn là nhà tuyển dụng?
                        </h2>
                        <p className="text-lg text-muted-foreground mb-8">
                            Đăng tin tuyển dụng và tiếp cận hàng ngàn ứng viên tiềm năng
                        </p>
                        <Link
                            href={ROUTES.EMPLOYER.DASHBOARD}
                            className="inline-flex items-center justify-center h-12 px-8 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                        >
                            Đăng tuyển ngay
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
