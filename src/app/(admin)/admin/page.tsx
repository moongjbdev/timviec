'use client';

import { useEffect, useState } from 'react';
import {
    Users,
    Building2,
    Briefcase,
    FileText,
    TrendingUp,
    UserPlus,
    CheckCircle,
    Clock,
} from 'lucide-react';
import { useAuth } from '@/lib/hooks';
import { adminApi } from '@/lib/api/admin';
import type { DashboardStatsResponse } from '@/types/admin';

// Stat card component
function StatCard({
    title,
    value,
    icon: Icon,
    subValue,
    subLabel,
    color = 'primary',
}: {
    title: string;
    value: number;
    icon: React.ElementType;
    subValue?: number;
    subLabel?: string;
    color?: 'primary' | 'success' | 'warning' | 'info';
}) {
    const colors = {
        primary: 'bg-primary/10 text-primary',
        success: 'bg-green-500/10 text-green-500',
        warning: 'bg-amber-500/10 text-amber-500',
        info: 'bg-blue-500/10 text-blue-500',
    };

    return (
        <div className="bg-card rounded-xl border border-border p-6 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm text-muted-foreground">{title}</p>
                    <p className="text-3xl font-bold mt-1">{value.toLocaleString()}</p>
                    {subValue !== undefined && subLabel && (
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-green-500" />
                            +{subValue} {subLabel}
                        </p>
                    )}
                </div>
                <div className={`p-3 rounded-lg ${colors[color]}`}>
                    <Icon className="h-6 w-6" />
                </div>
            </div>
        </div>
    );
}

// Stats section component
function StatsSection({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {children}
            </div>
        </div>
    );
}

export default function AdminDashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await adminApi.getDashboardStats();
                setStats(data);
            } catch (err) {
                setError('Không thể tải dữ liệu thống kê');
                console.error('Failed to fetch dashboard stats:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="h-8 bg-muted rounded w-1/3"></div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-32 bg-muted rounded-xl"></div>
                    ))}
                </div>
            </div>
        );
    }

    // Mock data if API fails
    const data = stats || {
        totalUsers: 1250,
        totalCandidates: 980,
        totalRecruiters: 250,
        totalAdmins: 20,
        newUsersThisMonth: 85,
        totalCompanies: 150,
        verifiedCompanies: 120,
        pendingCompanies: 30,
        totalJobs: 450,
        publishedJobs: 320,
        draftJobs: 80,
        closedJobs: 50,
        newJobsThisMonth: 45,
        totalApplications: 2800,
        pendingApplications: 450,
        hiredApplications: 180,
        newApplicationsThisMonth: 320,
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold">
                    Xin chào, {user?.fullName || 'Admin'}! 👋
                </h1>
                <p className="text-muted-foreground mt-1">
                    Tổng quan hệ thống Jobify
                </p>
            </div>

            {error && (
                <div className="bg-amber-500/10 border border-amber-500/20 text-amber-600 px-4 py-3 rounded-lg">
                    {error} - Đang hiển thị dữ liệu mẫu
                </div>
            )}

            {/* User Stats */}
            <StatsSection title="👥 Người dùng">
                <StatCard
                    title="Tổng người dùng"
                    value={data.totalUsers}
                    icon={Users}
                    subValue={data.newUsersThisMonth}
                    subLabel="tháng này"
                    color="primary"
                />
                <StatCard
                    title="Ứng viên"
                    value={data.totalCandidates}
                    icon={UserPlus}
                    color="info"
                />
                <StatCard
                    title="Nhà tuyển dụng"
                    value={data.totalRecruiters}
                    icon={Building2}
                    color="success"
                />
                <StatCard
                    title="Admin"
                    value={data.totalAdmins}
                    icon={Users}
                    color="warning"
                />
            </StatsSection>

            {/* Company Stats */}
            <StatsSection title="🏢 Công ty">
                <StatCard
                    title="Tổng công ty"
                    value={data.totalCompanies}
                    icon={Building2}
                    color="primary"
                />
                <StatCard
                    title="Đã xác thực"
                    value={data.verifiedCompanies}
                    icon={CheckCircle}
                    color="success"
                />
                <StatCard
                    title="Chờ xác thực"
                    value={data.pendingCompanies}
                    icon={Clock}
                    color="warning"
                />
            </StatsSection>

            {/* Job Stats */}
            <StatsSection title="💼 Tin tuyển dụng">
                <StatCard
                    title="Tổng tin"
                    value={data.totalJobs}
                    icon={Briefcase}
                    subValue={data.newJobsThisMonth}
                    subLabel="tháng này"
                    color="primary"
                />
                <StatCard
                    title="Đang tuyển"
                    value={data.publishedJobs}
                    icon={CheckCircle}
                    color="success"
                />
                <StatCard
                    title="Bản nháp"
                    value={data.draftJobs}
                    icon={FileText}
                    color="info"
                />
                <StatCard
                    title="Đã đóng"
                    value={data.closedJobs}
                    icon={Clock}
                    color="warning"
                />
            </StatsSection>

            {/* Application Stats */}
            <StatsSection title="📝 Đơn ứng tuyển">
                <StatCard
                    title="Tổng đơn"
                    value={data.totalApplications}
                    icon={FileText}
                    subValue={data.newApplicationsThisMonth}
                    subLabel="tháng này"
                    color="primary"
                />
                <StatCard
                    title="Chờ xử lý"
                    value={data.pendingApplications}
                    icon={Clock}
                    color="warning"
                />
                <StatCard
                    title="Đã tuyển"
                    value={data.hiredApplications}
                    icon={CheckCircle}
                    color="success"
                />
            </StatsSection>
        </div>
    );
}
