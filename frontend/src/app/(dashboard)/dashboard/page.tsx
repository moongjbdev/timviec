'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    LayoutDashboard,
    FileText,
    Heart,
    CheckCircle,
    Clock,
    XCircle,
    Briefcase,
    Building2,
    MapPin,
    Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { useAuth } from '@/lib/hooks';
import { ROUTES } from '@/constants';

interface DashboardStats {
    totalApplications: number;
    pendingApplications: number;
    interviewingApplications: number;
    savedJobs: number;
}

interface RecentApplication {
    id: string;
    status: 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'REJECTED' | 'HIRED';
    createdAt: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    companyLogo?: string;
    jobLocation: string;
    jobSlug?: string;
}

const statusConfig = {
    PENDING: { label: 'Chờ xử lý', className: 'bg-amber-500/10 text-amber-500', icon: Clock },
    REVIEWING: { label: 'Đang xem xét', className: 'bg-blue-500/10 text-blue-500', icon: Clock },
    SHORTLISTED: { label: 'Phù hợp', className: 'bg-green-500/10 text-green-500', icon: CheckCircle },
    REJECTED: { label: 'Từ chối', className: 'bg-red-500/10 text-red-500', icon: XCircle },
    HIRED: { label: 'Đã tuyển', className: 'bg-purple-500/10 text-purple-500', icon: CheckCircle },
};

function StatCard({ title, value, icon: Icon, href }: { title: string; value: number; icon: React.ElementType; href: string }) {
    return (
        <Link href={href} className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">{title}</p>
                    <p className="text-2xl font-bold mt-1">{value}</p>
                </div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" />
                </div>
            </div>
        </Link>
    );
}

export default function CandidateDashboardPage() {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<DashboardStats>({
        totalApplications: 0,
        pendingApplications: 0,
        interviewingApplications: 0,
        savedJobs: 0,
    });
    const [recentApplications, setRecentApplications] = useState<RecentApplication[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [appsRes, savedRes] = await Promise.all([
                    apiClient.get('/applications/my'),
                    apiClient.get('/saved-jobs').catch(() => ({ data: { data: [] } })),
                ]);

                const apps = Array.isArray(appsRes.data.data) ? appsRes.data.data : appsRes.data.data.content || [];
                const savedJobs = Array.isArray(savedRes.data.data) ? savedRes.data.data : savedRes.data.data.content || [];

                setStats({
                    totalApplications: apps.length,
                    pendingApplications: apps.filter((a: RecentApplication) => a.status === 'PENDING').length,
                    interviewingApplications: apps.filter((a: RecentApplication) => a.status === 'SHORTLISTED' || a.status === 'REVIEWING').length,
                    savedJobs: savedJobs.length,
                });

                setRecentApplications(apps.slice(0, 5));
            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Welcome */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <LayoutDashboard className="h-6 w-6 text-primary" />
                    Xin chào, {user?.fullName || 'Ứng viên'}!
                </h1>
                <p className="text-muted-foreground mt-1">
                    Theo dõi các ứng tuyển và tìm công việc phù hợp
                </p>
            </div>

            {/* Stats */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Tổng đơn ứng tuyển"
                    value={stats.totalApplications}
                    icon={FileText}
                    href={ROUTES.APPLICATIONS}
                />
                <StatCard
                    title="Đang chờ xử lý"
                    value={stats.pendingApplications}
                    icon={Clock}
                    href={ROUTES.APPLICATIONS}
                />
                <StatCard
                    title="Đang phỏng vấn"
                    value={stats.interviewingApplications}
                    icon={CheckCircle}
                    href={ROUTES.APPLICATIONS}
                />
                <StatCard
                    title="Việc đã lưu"
                    value={stats.savedJobs}
                    icon={Heart}
                    href={ROUTES.SAVED_JOBS}
                />
            </div>

            {/* Recent Applications */}
            <div className="bg-card rounded-xl border border-border">
                <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <h2 className="font-semibold">Đơn ứng tuyển gần đây</h2>
                    <Link href={ROUTES.APPLICATIONS} className="text-sm text-primary hover:underline">
                        Xem tất cả
                    </Link>
                </div>

                {recentApplications.length === 0 ? (
                    <div className="p-8 text-center">
                        <Briefcase className="h-10 w-10 mx-auto text-muted-foreground/50" />
                        <p className="mt-3 text-muted-foreground">Bạn chưa ứng tuyển công việc nào</p>
                        <Link
                            href={ROUTES.JOBS}
                            className="inline-block mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90"
                        >
                            Tìm việc ngay
                        </Link>
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {recentApplications.map((app) => {
                            const StatusIcon = statusConfig[app.status].icon;
                            return (
                                <div key={app.id} className="flex items-center gap-4 p-4 hover:bg-muted/30 transition-colors">
                                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                                        {app.companyLogo ? (
                                            <img src={app.companyLogo} alt="" className="w-12 h-12 rounded-lg object-cover" />
                                        ) : (
                                            <Building2 className="h-5 w-5 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <Link href={ROUTES.JOB_DETAIL(app.jobSlug || app.jobId)} className="font-medium truncate hover:text-primary transition-colors">
                                            {app.jobTitle}
                                        </Link>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
                                            <span>{app.companyName}</span>
                                            {app.jobLocation && (
                                                <>
                                                    <span>•</span>
                                                    <span className="flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" />
                                                        {app.jobLocation}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                    <span className={cn(
                                        'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap',
                                        statusConfig[app.status].className
                                    )}>
                                        <StatusIcon className="h-3 w-3" />
                                        {statusConfig[app.status].label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Quick Actions */}
            <div className="grid sm:grid-cols-2 gap-4">
                <Link
                    href={ROUTES.JOBS}
                    className="flex items-center gap-4 p-5 bg-primary/5 rounded-xl border border-primary/20 hover:bg-primary/10 transition-colors"
                >
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Briefcase className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                        <p className="font-semibold">Tìm việc làm</p>
                        <p className="text-sm text-muted-foreground">Khám phá các cơ hội việc làm mới</p>
                    </div>
                </Link>
                <Link
                    href={ROUTES.PROFILE}
                    className="flex items-center gap-4 p-5 bg-card rounded-xl border border-border hover:shadow-md transition-shadow"
                >
                    <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                        <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                        <p className="font-semibold">Cập nhật hồ sơ</p>
                        <p className="text-sm text-muted-foreground">Hoàn thiện hồ sơ để tăng cơ hội</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}
