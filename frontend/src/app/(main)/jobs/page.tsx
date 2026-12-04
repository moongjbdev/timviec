'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import {
    Search,
    MapPin,
    Briefcase,
    DollarSign,
    Filter,
    X,
    Loader2,
    Building2,
    Clock,
    ChevronLeft,
    ChevronRight,
    Wifi,
    SlidersHorizontal,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES, VIETNAM_LOCATIONS, getLocationLabel } from '@/constants';
import { Job } from '@/types';

const jobTypes = [
    { value: 'FULL_TIME', label: 'Toàn thời gian' },
    { value: 'PART_TIME', label: 'Bán thời gian' },
    { value: 'CONTRACT', label: 'Hợp đồng' },
    { value: 'INTERNSHIP', label: 'Thực tập' },
];

const experienceLevels = [
    { value: 'INTERN', label: 'Thực tập' },
    { value: 'FRESHER', label: 'Fresher' },
    { value: 'JUNIOR', label: 'Junior' },
    { value: 'MIDDLE', label: 'Middle' },
    { value: 'SENIOR', label: 'Senior' },
];

const remoteTypes = [
    { value: 'ONSITE', label: 'Làm tại văn phòng' },
    { value: 'HYBRID', label: 'Hybrid' },
    { value: 'REMOTE', label: 'Remote' },
];

const salaryRanges = [
    { value: '0-10', label: 'Dưới 10 triệu', min: 0, max: 10000000 },
    { value: '10-20', label: '10 - 20 triệu', min: 10000000, max: 20000000 },
    { value: '20-30', label: '20 - 30 triệu', min: 20000000, max: 30000000 },
    { value: '30-50', label: '30 - 50 triệu', min: 30000000, max: 50000000 },
    { value: '50+', label: 'Trên 50 triệu', min: 50000000, max: undefined },
];

const sortOptions = [
    { value: 'createdAt,desc', label: 'Mới nhất' },
    { value: 'salaryMax,desc', label: 'Lương cao nhất' },
    { value: 'salaryMin,asc', label: 'Lương thấp nhất' },
];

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

export default function JobsPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [jobs, setJobs] = useState<Job[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const [showFilters, setShowFilters] = useState(false);

    // Filters from URL
    const keyword = searchParams.get('keyword') || '';
    const location = searchParams.get('location') || '';
    const jobType = searchParams.get('jobType') || '';
    const experienceLevel = searchParams.get('experienceLevel') || '';
    const remoteType = searchParams.get('remoteType') || '';
    const salaryRange = searchParams.get('salaryRange') || '';
    const sort = searchParams.get('sort') || 'createdAt,desc';
    const page = parseInt(searchParams.get('page') || '1');

    // Local filter state for search inputs
    const [localKeyword, setLocalKeyword] = useState(keyword);
    const [localLocation, setLocalLocation] = useState(location);

    // Sync local state with URL params
    useEffect(() => {
        setLocalKeyword(keyword);
        setLocalLocation(location);
    }, [keyword, location]);

    useEffect(() => {
        const fetchJobs = async () => {
            setLoading(true);
            try {
                const params = new URLSearchParams();
                if (keyword) params.set('keyword', keyword);
                if (location) params.set('location', location);
                if (jobType) params.set('jobType', jobType);
                if (experienceLevel) params.set('experienceLevel', experienceLevel);
                if (remoteType) params.set('remoteType', remoteType);

                // Handle salary range
                if (salaryRange) {
                    const range = salaryRanges.find(r => r.value === salaryRange);
                    if (range) {
                        if (range.min) params.set('salaryMin', String(range.min));
                        if (range.max) params.set('salaryMax', String(range.max));
                    }
                }

                // Handle sort
                if (sort) {
                    const [sortField, sortDir] = sort.split(',');
                    params.set('sort', `${sortField},${sortDir}`);
                }

                params.set('page', String(page - 1));
                params.set('size', '12');

                const response = await apiClient.get(`/jobs/search?${params.toString()}`);
                const data = response.data.data;
                setJobs(data.content || []);
                setTotalPages(data.totalPages || 1);
                setTotalElements(data.totalElements || 0);
            } catch (err) {
                console.error('Failed to fetch jobs:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, [keyword, location, jobType, experienceLevel, remoteType, salaryRange, sort, page]);

    const updateFilters = (newFilters: Record<string, string>) => {
        const params = new URLSearchParams(searchParams.toString());
        Object.entries(newFilters).forEach(([key, value]) => {
            if (value) params.set(key, value);
            else params.delete(key);
        });
        if (!newFilters.hasOwnProperty('page')) {
            params.set('page', '1'); // Reset page on filter change
        }
        router.push(`/jobs?${params.toString()}`);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        updateFilters({ keyword: localKeyword, location: localLocation });
    };

    const clearFilters = () => {
        setLocalKeyword('');
        setLocalLocation('');
        router.push('/jobs');
    };

    const activeFiltersCount = [keyword, location, jobType, experienceLevel, remoteType, salaryRange].filter(Boolean).length;

    return (
        <div className="min-h-screen bg-muted/30">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent py-10 px-4">
                <div className="container mx-auto max-w-6xl">
                    <h1 className="text-3xl font-bold">Tìm việc làm</h1>
                    <p className="text-muted-foreground mt-2">
                        {totalElements > 0
                            ? `Tìm thấy ${totalElements.toLocaleString()} việc làm phù hợp`
                            : 'Khám phá hàng nghìn cơ hội việc làm phù hợp với bạn'}
                    </p>

                    {/* Search Form */}
                    <form onSubmit={handleSearch} className="mt-6 bg-card border border-border rounded-2xl p-3 shadow-lg">
                        <div className="flex flex-col md:flex-row gap-3">
                            {/* Keyword Input */}
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Vị trí, kỹ năng, công ty..."
                                    value={localKeyword}
                                    onChange={(e) => setLocalKeyword(e.target.value)}
                                    className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>

                            {/* Location Select */}
                            <div className="md:w-64 relative">
                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none z-10" />
                                <select
                                    value={localLocation}
                                    onChange={(e) => setLocalLocation(e.target.value)}
                                    className="w-full h-12 pl-12 pr-4 rounded-xl border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring appearance-none cursor-pointer"
                                >
                                    <option value="">Tất cả địa điểm</option>
                                    {VIETNAM_LOCATIONS.map((loc) => (
                                        <option key={loc.value} value={loc.value}>
                                            {loc.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Search Button */}
                            <button
                                type="submit"
                                className="h-12 px-8 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                            >
                                <Search className="h-5 w-5" />
                                Tìm kiếm
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <div className="container mx-auto max-w-6xl px-4 py-8">
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Filters Sidebar */}
                    <aside className={cn(
                        'w-full lg:w-72 shrink-0',
                        showFilters ? 'block' : 'hidden lg:block'
                    )}>
                        <div className="bg-card rounded-xl border border-border p-5 sticky top-4">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="font-semibold flex items-center gap-2">
                                    <SlidersHorizontal className="h-4 w-4" />
                                    Bộ lọc
                                </h3>
                                {activeFiltersCount > 0 && (
                                    <button
                                        onClick={clearFilters}
                                        className="text-xs text-primary hover:underline"
                                    >
                                        Xóa tất cả ({activeFiltersCount})
                                    </button>
                                )}
                            </div>

                            {/* Remote Type */}
                            <div className="space-y-2 mb-6">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Wifi className="h-4 w-4 text-muted-foreground" />
                                    Hình thức làm việc
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {remoteTypes.map((type) => (
                                        <button
                                            key={type.value}
                                            onClick={() => updateFilters({ remoteType: remoteType === type.value ? '' : type.value })}
                                            className={cn(
                                                'px-3 py-1.5 rounded-lg text-sm transition-colors border',
                                                remoteType === type.value
                                                    ? 'bg-primary text-primary-foreground border-primary'
                                                    : 'border-border hover:border-primary/50'
                                            )}
                                        >
                                            {type.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Job Type */}
                            <div className="space-y-2 mb-6">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                                    Loại hình công việc
                                </label>
                                <div className="space-y-1">
                                    {jobTypes.map((type) => (
                                        <button
                                            key={type.value}
                                            onClick={() => updateFilters({ jobType: jobType === type.value ? '' : type.value })}
                                            className={cn(
                                                'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                                                jobType === type.value
                                                    ? 'bg-primary/10 text-primary font-medium'
                                                    : 'hover:bg-muted'
                                            )}
                                        >
                                            {type.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Experience Level */}
                            <div className="space-y-2 mb-6">
                                <label className="text-sm font-medium">Kinh nghiệm</label>
                                <div className="space-y-1">
                                    {experienceLevels.map((level) => (
                                        <button
                                            key={level.value}
                                            onClick={() => updateFilters({ experienceLevel: experienceLevel === level.value ? '' : level.value })}
                                            className={cn(
                                                'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                                                experienceLevel === level.value
                                                    ? 'bg-primary/10 text-primary font-medium'
                                                    : 'hover:bg-muted'
                                            )}
                                        >
                                            {level.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Salary Range */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                                    Mức lương
                                </label>
                                <div className="space-y-1">
                                    {salaryRanges.map((range) => (
                                        <button
                                            key={range.value}
                                            onClick={() => updateFilters({ salaryRange: salaryRange === range.value ? '' : range.value })}
                                            className={cn(
                                                'w-full text-left px-3 py-2 rounded-lg text-sm transition-colors',
                                                salaryRange === range.value
                                                    ? 'bg-primary/10 text-primary font-medium'
                                                    : 'hover:bg-muted'
                                            )}
                                        >
                                            {range.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Jobs List */}
                    <div className="flex-1">
                        {/* Mobile Filter Toggle & Sort */}
                        <div className="flex items-center gap-3 mb-4">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card"
                            >
                                <Filter className="h-4 w-4" />
                                Bộ lọc
                                {activeFiltersCount > 0 && (
                                    <span className="w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                                        {activeFiltersCount}
                                    </span>
                                )}
                            </button>

                            <div className="ml-auto flex items-center gap-2">
                                <span className="text-sm text-muted-foreground hidden sm:inline">Sắp xếp:</span>
                                <select
                                    value={sort}
                                    onChange={(e) => updateFilters({ sort: e.target.value })}
                                    className="px-3 py-2 rounded-lg border border-border bg-card text-sm cursor-pointer"
                                >
                                    {sortOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Active Filters Chips */}
                        {activeFiltersCount > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                                {keyword && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary/10 text-primary">
                                        🔍 {keyword}
                                        <button onClick={() => { setLocalKeyword(''); updateFilters({ keyword: '' }); }} className="ml-1 hover:text-primary/70">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                {location && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary/10 text-primary">
                                        📍 {getLocationLabel(location)}
                                        <button onClick={() => { setLocalLocation(''); updateFilters({ location: '' }); }} className="ml-1 hover:text-primary/70">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                {jobType && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary/10 text-primary">
                                        {jobTypes.find(t => t.value === jobType)?.label}
                                        <button onClick={() => updateFilters({ jobType: '' })} className="ml-1 hover:text-primary/70">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                {experienceLevel && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary/10 text-primary">
                                        {experienceLevels.find(l => l.value === experienceLevel)?.label}
                                        <button onClick={() => updateFilters({ experienceLevel: '' })} className="ml-1 hover:text-primary/70">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                {remoteType && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary/10 text-primary">
                                        {remoteTypes.find(r => r.value === remoteType)?.label}
                                        <button onClick={() => updateFilters({ remoteType: '' })} className="ml-1 hover:text-primary/70">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                                {salaryRange && (
                                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm bg-primary/10 text-primary">
                                        💰 {salaryRanges.find(r => r.value === salaryRange)?.label}
                                        <button onClick={() => updateFilters({ salaryRange: '' })} className="ml-1 hover:text-primary/70">
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Results */}
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                            </div>
                        ) : jobs.length === 0 ? (
                            <div className="text-center py-16 bg-card rounded-xl border border-border">
                                <Briefcase className="h-16 w-16 mx-auto text-muted-foreground/30" />
                                <h3 className="mt-4 text-lg font-medium">Không tìm thấy công việc</h3>
                                <p className="mt-2 text-muted-foreground">Thử thay đổi từ khóa hoặc bộ lọc</p>
                                <button
                                    onClick={clearFilters}
                                    className="mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
                                >
                                    Xóa bộ lọc
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="grid gap-4">
                                    {jobs.map((job) => (
                                        <Link
                                            key={job.id}
                                            href={ROUTES.JOB_DETAIL(job.slug || job.id)}
                                            className="group block bg-card rounded-xl border border-border p-5 hover:shadow-lg hover:border-primary/30 transition-all"
                                        >
                                            <div className="flex gap-4">
                                                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center flex-shrink-0 overflow-hidden">
                                                    {job.companyLogo ? (
                                                        <img
                                                            src={job.companyLogo}
                                                            alt={job.companyName}
                                                            className="w-14 h-14 object-cover"
                                                        />
                                                    ) : (
                                                        <Building2 className="h-6 w-6 text-muted-foreground" />
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="font-semibold text-lg line-clamp-1 group-hover:text-primary transition-colors">
                                                        {job.title}
                                                    </h3>
                                                    <p className="text-muted-foreground">{job.companyName}</p>
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
                                                        {job.location && (
                                                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                                                <MapPin className="h-3.5 w-3.5" />
                                                                {getLocationLabel(job.location) || job.location}
                                                            </span>
                                                        )}
                                                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                                            <Briefcase className="h-3.5 w-3.5" />
                                                            {jobTypes.find(t => t.value === job.jobType)?.label || job.jobType}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-sm font-medium text-primary">
                                                            <DollarSign className="h-3.5 w-3.5" />
                                                            {formatSalary(job.salaryMin, job.salaryMax)}
                                                        </span>
                                                        <span className="flex items-center gap-1 text-xs text-muted-foreground ml-auto">
                                                            <Clock className="h-3 w-3" />
                                                            {timeAgo(job.createdAt)}
                                                        </span>
                                                    </div>
                                                    {/* Skills */}
                                                    {job.skills && job.skills.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5 mt-3">
                                                            {job.skills.slice(0, 4).map((skill: any) => (
                                                                <span
                                                                    key={skill.id || skill.name}
                                                                    className="px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground"
                                                                >
                                                                    {skill.name}
                                                                </span>
                                                            ))}
                                                            {job.skills.length > 4 && (
                                                                <span className="px-2 py-0.5 text-xs text-muted-foreground">
                                                                    +{job.skills.length - 4}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>

                                {/* Pagination */}
                                {totalPages > 1 && (
                                    <div className="flex items-center justify-center gap-2 mt-8">
                                        <button
                                            onClick={() => updateFilters({ page: String(page - 1) })}
                                            disabled={page === 1}
                                            className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </button>

                                        {/* Page numbers */}
                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                                let pageNum;
                                                if (totalPages <= 5) {
                                                    pageNum = i + 1;
                                                } else if (page <= 3) {
                                                    pageNum = i + 1;
                                                } else if (page >= totalPages - 2) {
                                                    pageNum = totalPages - 4 + i;
                                                } else {
                                                    pageNum = page - 2 + i;
                                                }
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        onClick={() => updateFilters({ page: String(pageNum) })}
                                                        className={cn(
                                                            'w-10 h-10 rounded-lg text-sm font-medium transition-colors',
                                                            page === pageNum
                                                                ? 'bg-primary text-primary-foreground'
                                                                : 'hover:bg-muted'
                                                        )}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <button
                                            onClick={() => updateFilters({ page: String(page + 1) })}
                                            disabled={page === totalPages}
                                            className="p-2 rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
