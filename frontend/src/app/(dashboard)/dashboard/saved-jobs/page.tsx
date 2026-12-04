'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    Heart,
    Search,
    Trash2,
    Loader2,
    Building2,
    MapPin,
    DollarSign,
    Clock,
    Briefcase,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';

interface SavedJob {
    savedJobId: string;
    savedAt: string;
    jobId: string;
    jobTitle: string;
    jobSlug?: string;
    location: string;
    jobType: string;
    salaryMin?: number;
    salaryMax?: number;
    deadline?: string;
    companyId: string;
    companyName: string;
    companyLogo?: string;
}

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

export default function SavedJobsPage() {
    const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [removingId, setRemovingId] = useState<string | null>(null);

    useEffect(() => {
        const fetchSavedJobs = async () => {
            try {
                const response = await apiClient.get('/saved-jobs');
                const data = response.data.data;
                setSavedJobs(Array.isArray(data) ? data : data.content || []);
            } catch (err) {
                setError('Không thể tải danh sách việc đã lưu');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSavedJobs();
    }, []);

    const handleRemove = async (jobId: string) => {
        setRemovingId(jobId);
        try {
            await apiClient.delete(`/saved-jobs/${jobId}`);
            setSavedJobs(savedJobs.filter(sj => sj.jobId !== jobId));
        } catch (err) {
            console.error('Failed to remove saved job:', err);
        } finally {
            setRemovingId(null);
        }
    };

    const filteredJobs = savedJobs.filter((sj) =>
        sj.jobTitle.toLowerCase().includes(searchKeyword.toLowerCase()) ||
        sj.companyName.toLowerCase().includes(searchKeyword.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Heart className="h-6 w-6 text-primary fill-primary" />
                    Việc đã lưu
                </h1>
                <p className="text-muted-foreground mt-1">
                    Các công việc bạn đã lưu để xem sau ({savedJobs.length} việc)
                </p>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                    type="text"
                    placeholder="Tìm theo tiêu đề hoặc công ty..."
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                    className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                />
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error}
                </div>
            )}

            {/* Saved Jobs */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                    <Heart className="h-12 w-12 mx-auto text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-medium">Chưa lưu công việc nào</h3>
                    <p className="mt-1 text-muted-foreground">Lưu các công việc yêu thích để xem lại sau</p>
                    <Link
                        href={ROUTES.JOBS}
                        className="inline-block mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90"
                    >
                        Tìm việc ngay
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {filteredJobs.map((savedJob) => (
                        <div
                            key={savedJob.savedJobId}
                            className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow relative group"
                        >
                            {/* Remove Button */}
                            <button
                                onClick={() => handleRemove(savedJob.jobId)}
                                disabled={removingId === savedJob.jobId}
                                className="absolute top-4 right-4 p-2 rounded-lg bg-muted/50 opacity-0 group-hover:opacity-100 hover:bg-destructive/10 hover:text-destructive transition-all"
                                title="Bỏ lưu"
                            >
                                {removingId === savedJob.jobId ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Trash2 className="h-4 w-4" />
                                )}
                            </button>

                            <div className="flex gap-4">
                                {/* Company Logo */}
                                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                                    {savedJob.companyLogo ? (
                                        <img
                                            src={savedJob.companyLogo}
                                            alt={savedJob.companyName}
                                            className="w-12 h-12 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <Building2 className="h-5 w-5 text-muted-foreground" />
                                    )}
                                </div>

                                {/* Job Info */}
                                <div className="flex-1 min-w-0 pr-8">
                                    <Link
                                        href={ROUTES.JOB_DETAIL(savedJob.jobSlug || savedJob.jobId)}
                                        className="font-semibold hover:text-primary transition-colors line-clamp-1"
                                    >
                                        {savedJob.jobTitle}
                                    </Link>
                                    <p className="text-sm text-muted-foreground mt-0.5">
                                        {savedJob.companyName}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted-foreground">
                                        {savedJob.location && (
                                            <span className="flex items-center gap-1 px-2 py-1 bg-muted rounded-md">
                                                <MapPin className="h-3 w-3" />
                                                {savedJob.location}
                                            </span>
                                        )}
                                        <span className="flex items-center gap-1 px-2 py-1 bg-muted rounded-md">
                                            <Briefcase className="h-3 w-3" />
                                            {savedJob.jobType}
                                        </span>
                                        <span className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded-md">
                                            <DollarSign className="h-3 w-3" />
                                            {formatSalary(savedJob.salaryMin, savedJob.salaryMax)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between mt-4 pt-3 border-t border-border">
                                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            Lưu: {new Date(savedJob.savedAt).toLocaleDateString('vi-VN')}
                                        </span>
                                        <Link
                                            href={ROUTES.JOB_DETAIL(savedJob.jobSlug || savedJob.jobId)}
                                            className="text-sm text-primary font-medium hover:underline"
                                        >
                                            Xem chi tiết
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
