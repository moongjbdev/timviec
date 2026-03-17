'use client';

import { useEffect, useState } from 'react';
import { Briefcase, FileText, Users, Eye, TrendingUp, Clock, Plus, Loader2, AlertCircle, Building2 } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/hooks';
import { ROUTES } from '@/constants';
import apiClient from '@/lib/api/client';
import { formatDistanceToNow, differenceInDays } from 'date-fns';
import { vi } from 'date-fns/locale';

// Types matched with Backend DTOs
interface JobResponse {
    id: string;
    title: string;
    status: 'PUBLISHED' | 'CLOSED' | 'DRAFT' | 'EXPIRED';
    viewsCount?: number;
    applicationsCount?: number;
    deadline: string;
    createdAt: string;
}

interface ApplicationResponse {
    id: string;
    jobTitle: string;
    candidateName: string;
    status: 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'HIRED' | 'REJECTED';
    appliedAt: string;
}

// Stat card component
function StatCard({
    title,
    value,
    icon: Icon,
    trend,
    href,
    loading = false,
}: {
    title: string;
    value: string | number;
    icon: React.ElementType;
    trend?: string;
    href?: string;
    loading?: boolean;
}) {
    const content = (
        <div className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow h-full">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">{title}</p>
                    {loading ? (
                        <div className="h-9 w-24 bg-muted animate-pulse rounded mt-1" />
                    ) : (
                        <p className="text-3xl font-bold mt-1">{value}</p>
                    )}
                    {trend && (
                        <p className="text-xs text-success mt-2 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3" />
                            {trend}
                        </p>
                    )}
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                    <Icon className="h-6 w-6 text-primary" />
                </div>
            </div>
        </div>
    );

    return href ? <Link href={href} className="block h-full">{content}</Link> : content;
}

// Recent activity item
function ActivityItem({
    title,
    description,
    time,
    status,
    statusLabel,
    statusColor,
}: {
    title: string;
    description: string;
    time: string;
    status?: string;
    statusLabel?: string;
    statusColor?: string;
}) {
    return (
        <div className="flex items-start gap-4 py-4 border-b border-border last:border-0 hover:bg-muted/30 transition-colors px-2 rounded-lg -mx-2">
            <div className="p-2 rounded-lg bg-muted shrink-0">
                <Clock className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{title}</p>
                <p className="text-sm text-muted-foreground truncate">{description}</p>
            </div>
            <div className="text-right shrink-0">
                {status && (
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${statusColor || 'bg-muted text-muted-foreground'}`}>
                        {statusLabel || status}
                    </span>
                )}
                <p className="text-xs text-muted-foreground mt-1 whitespace-nowrap">{time}</p>
            </div>
        </div>
    );
}

export default function RecruiterDashboardPage() {
    const { user } = useAuth();
    const [jobs, setJobs] = useState<JobResponse[]>([]);
    const [applications, setApplications] = useState<ApplicationResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [noCompany, setNoCompany] = useState(false);

    useEffect(() => {
        const fetchDashboardData = async () => {
            let hasCompany = true;

            // Fetch jobs
            try {
                const jobsRes = await apiClient.get('/jobs/my');
                setJobs(jobsRes.data.data || []);
            } catch (err: any) {
                // Check if the error is due to not belonging to a company
                if (err.response?.status === 400 &&
                    err.response?.data?.message?.includes("don't belong to any company")) {
                    hasCompany = false;
                }
                setJobs([]);
            }

            // Fetch applications (separately so jobs still load if this fails)
            try {
                const applicationsRes = await apiClient.get('/applications/company');
                setApplications(applicationsRes.data.data || []);
            } catch (err: any) {
                // Check if the error is due to not belonging to a company
                if (err.response?.status === 400 &&
                    err.response?.data?.message?.includes("don't belong to any company")) {
                    hasCompany = false;
                }
                setApplications([]);
            }

            setNoCompany(!hasCompany);
            setLoading(false);
        };

        fetchDashboardData();
    }, []);

    // Helper to format deadline
    const formatDeadline = (deadline: string) => {
        const days = differenceInDays(new Date(deadline), new Date());
        if (days < 0) return 'Đã kết thúc';
        if (days === 0) return 'Hết hạn hôm nay';
        return `${days} ngày còn lại`;
    };

    // Helper to map application status
    const getApplicationStatusInfo = (status: string) => {
        const map: Record<string, { label: string; color: string }> = {
            PENDING: { label: 'Chờ xem', color: 'bg-yellow-500/10 text-yellow-500' },
            REVIEWING: { label: 'Đang xem xét', color: 'bg-blue-500/10 text-blue-500' },
            SHORTLISTED: { label: 'Trong danh sách ngắn', color: 'bg-indigo-500/10 text-indigo-500' },
            INTERVIEW: { label: 'Phỏng vấn', color: 'bg-cyan-500/10 text-cyan-500' },
            OFFERED: { label: 'Đề nghị', color: 'bg-purple-500/10 text-purple-500' },
            HIRED: { label: 'Đã tuyển', color: 'bg-green-500/10 text-green-500' },
            REJECTED: { label: 'Từ chối', color: 'bg-red-500/10 text-red-500' },
        };
        return map[status] || { label: status, color: 'bg-muted text-muted-foreground' };
    };

    // Calculated Stats
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter(j => j.status === 'PUBLISHED').length;
    const totalApplications = applications.length;
    const pendingApplications = applications.filter(a => a.status === 'PENDING').length;
    const totalViews = jobs.reduce((acc, job) => acc + (job.viewsCount || 0), 0);

    // Filtered Lists
    const recentApplications = [...applications]
        .sort((a, b) => new Date(b.appliedAt).getTime() - new Date(a.appliedAt).getTime())
        .slice(0, 5);

    const activeJobsList = jobs
        .filter(j => j.status === 'PUBLISHED')
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold">
                        Xin chào, {user?.fullName || 'Nhà tuyển dụng'}! 👋
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Quản lý tin tuyển dụng và ứng viên của bạn.
                    </p>
                </div>
                <Link
                    href={ROUTES.EMPLOYER.POST_JOB}
                    className="hidden md:flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="h-4 w-4" />
                    Đăng tin tuyển dụng
                </Link>
            </div>

            {/* No Company Banner */}
            {noCompany && (
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 px-6 py-4 rounded-xl flex flex-col md:flex-row md:items-center gap-4">
                    <Building2 className="h-8 w-8 shrink-0" />
                    <div className="flex-1">
                        <h3 className="font-semibold">Bạn chưa thuộc công ty nào</h3>
                        <p className="text-sm opacity-80">
                            Để đăng tin tuyển dụng và quản lý ứng viên, bạn cần tạo công ty mới hoặc gửi yêu cầu tham gia một công ty đã có sẵn.
                        </p>
                    </div>
                    <Link
                        href={ROUTES.EMPLOYER.COMPANY}
                        className="shrink-0 px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700 transition-colors"
                    >
                        Tạo công ty ngay
                    </Link>
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Tin tuyển dụng"
                    value={totalJobs}
                    icon={Briefcase}
                    trend={`${activeJobs} đang hoạt động`}
                    href={ROUTES.EMPLOYER.JOBS}
                    loading={loading}
                />
                <StatCard
                    title="Tổng ứng viên"
                    value={totalApplications}
                    icon={Users}
                    trend={applications.length > 0 ? `+${applications.length} mới` : undefined} // Mock trend for now
                    href={ROUTES.EMPLOYER.APPLICATIONS}
                    loading={loading}
                />
                <StatCard
                    title="Lượt xem tin"
                    value={totalViews}
                    icon={Eye}
                    // trend="+15% so với tuần trước" // Mock trend
                    loading={loading}
                />
                <StatCard
                    title="Đơn chờ xử lý"
                    value={pendingApplications}
                    icon={FileText}
                    href={ROUTES.EMPLOYER.APPLICATIONS}
                    loading={loading}
                />
            </div>

            {/* Content Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
                {/* Recent Applications */}
                <div className="bg-card rounded-xl border border-border p-6 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            Ứng viên mới nhất
                        </h2>
                        <Link
                            href={ROUTES.EMPLOYER.APPLICATIONS}
                            className="text-sm text-primary hover:underline"
                        >
                            Xem tất cả
                        </Link>
                    </div>
                    {loading ? (
                        <div className="flex-1 flex items-center justify-center min-h-[200px]">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : recentApplications.length > 0 ? (
                        <div className="divide-y divide-border">
                            {recentApplications.map((app) => {
                                const statusInfo = getApplicationStatusInfo(app.status);
                                return (
                                    <ActivityItem
                                        key={app.id}
                                        title={app.candidateName}
                                        description={app.jobTitle}
                                        time={formatDistanceToNow(new Date(app.appliedAt), { addSuffix: true, locale: vi })}
                                        status={app.status}
                                        statusLabel={statusInfo.label}
                                        statusColor={statusInfo.color}
                                    />
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground py-8">
                            <FileText className="h-10 w-10 mb-2 opacity-20" />
                            <p>Chưa có ứng viên nào</p>
                        </div>
                    )}
                </div>

                {/* Active Jobs */}
                <div className="bg-card rounded-xl border border-border p-6 h-full flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-semibold flex items-center gap-2">
                            <Briefcase className="h-5 w-5 text-primary" />
                            Tin tuyển dụng hoạt động
                        </h2>
                        <Link
                            href={ROUTES.EMPLOYER.JOBS}
                            className="text-sm text-primary hover:underline"
                        >
                            Quản lý
                        </Link>
                    </div>
                    {loading ? (
                        <div className="flex-1 flex items-center justify-center min-h-[200px]">
                            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                    ) : activeJobsList.length > 0 ? (
                        <div className="divide-y divide-border">
                            {activeJobsList.map((job) => (
                                <ActivityItem
                                    key={job.id}
                                    title={job.title}
                                    description={`${job.applicationsCount || 0} ứng viên • ${formatDeadline(job.deadline)}`}
                                    time="Đang tuyển"
                                    status="PUBLISHED"
                                    statusLabel="Active"
                                    statusColor="bg-green-500/10 text-green-500"
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground py-8">
                            <Briefcase className="h-10 w-10 mb-2 opacity-20" />
                            <p>Chưa có tin tuyển dụng nào đang hoạt động</p>
                            <Link
                                href={ROUTES.EMPLOYER.POST_JOB}
                                className="mt-4 text-primary hover:underline text-sm"
                            >
                                Đăng tin ngay
                            </Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 rounded-xl p-6">
                <h2 className="font-semibold mb-4">Hành động nhanh</h2>
                <div className="flex flex-wrap gap-3">
                    <Link
                        href={ROUTES.EMPLOYER.POST_JOB}
                        className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                        Đăng tin mới
                    </Link>
                    <Link
                        href={ROUTES.EMPLOYER.APPLICATIONS}
                        className="px-4 py-2 bg-card border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                    >
                        Xem ứng viên
                    </Link>
                    <Link
                        href={ROUTES.EMPLOYER.COMPANY}
                        className="px-4 py-2 bg-card border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
                    >
                        Cập nhật công ty
                    </Link>
                </div>
            </div>
        </div>
    );
}
