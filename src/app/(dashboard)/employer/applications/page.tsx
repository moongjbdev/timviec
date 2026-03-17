'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    FileText,
    Search,
    Eye,
    Clock,
    CheckCircle,
    XCircle,
    Loader2,
    Mail,
    User,
    Briefcase,
    Building2,
    MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';

// Flat structure matching backend response
interface Application {
    id: string;
    jobId: string;
    jobTitle: string;
    candidateId: string;
    candidateName: string;
    candidateEmail: string;
    candidateAvatar: string;
    cvId: string;
    cvOriginalName: string;
    cvFilePath: string;
    status: 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'HIRED' | 'REJECTED';
    appliedAt: string;
}

const statusConfig = {
    PENDING: { label: 'Chờ xử lý', className: 'bg-amber-500/10 text-amber-500', icon: Clock },
    REVIEWING: { label: 'Đang xem xét', className: 'bg-blue-500/10 text-blue-500', icon: Eye },
    SHORTLISTED: { label: 'Phù hợp', className: 'bg-indigo-500/10 text-indigo-500', icon: CheckCircle },
    INTERVIEW: { label: 'Phỏng vấn', className: 'bg-purple-500/10 text-purple-500', icon: MessageSquare },
    OFFERED: { label: 'Đề nghị', className: 'bg-green-500/10 text-green-500', icon: CheckCircle },
    HIRED: { label: 'Đã tuyển', className: 'bg-teal-500/10 text-teal-500', icon: Briefcase },
    REJECTED: { label: 'Từ chối', className: 'bg-red-500/10 text-red-500', icon: XCircle },
};

type StatusFilter = 'ALL' | 'PENDING' | 'SHORTLISTED' | 'REJECTED';

export default function EmployerApplicationsPage() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [noCompany, setNoCompany] = useState(false);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await apiClient.get('/applications/company');
                const data = response.data.data;
                setApplications(Array.isArray(data) ? data : data.content || []);
            } catch (err: unknown) {
                const error = err as { response?: { status?: number; data?: { message?: string } } };
                if (error.response?.status === 400 && error.response?.data?.message?.includes("don't belong to any company")) {
                    setNoCompany(true);
                } else {
                    setError('Không thể tải danh sách đơn ứng tuyển');
                    console.error('Failed to fetch applications:', err);
                }
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const filteredApplications = applications.filter((app) => {
        const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
        const matchesSearch =
            (app.candidateName?.toLowerCase() || '').includes(searchKeyword.toLowerCase()) ||
            (app.jobTitle?.toLowerCase() || '').includes(searchKeyword.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const statusCounts = {
        ALL: applications.length,
        PENDING: applications.filter((a) => a.status === 'PENDING').length,
        SHORTLISTED: applications.filter((a) => a.status === 'SHORTLISTED').length,
        REJECTED: applications.filter((a) => a.status === 'REJECTED').length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <FileText className="h-6 w-6 text-primary" />
                    Đơn ứng tuyển
                </h1>
                <p className="text-muted-foreground mt-1">
                    Quản lý tất cả đơn ứng tuyển từ các tin tuyển dụng
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Tìm theo tên ứng viên hoặc vị trí..."
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                </div>

                {/* Status Filter */}
                <div className="flex gap-2 flex-wrap">
                    {(['ALL', 'PENDING', 'SHORTLISTED', 'REJECTED'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={cn(
                                'px-3 py-2 text-sm rounded-lg border transition-colors',
                                statusFilter === status
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-background border-border hover:bg-muted'
                            )}
                        >
                            {status === 'ALL' ? 'Tất cả' : statusConfig[status].label} ({statusCounts[status]})
                        </button>
                    ))}
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error}
                </div>
            )}

            {/* No Company State */}
            {noCompany ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                    <Building2 className="h-12 w-12 mx-auto text-amber-500" />
                    <h3 className="mt-4 text-lg font-medium">Bạn chưa thuộc công ty nào</h3>
                    <p className="mt-1 text-muted-foreground max-w-md mx-auto">
                        Để xem các đơn ứng tuyển, bạn cần tạo công ty mới hoặc gửi yêu cầu tham gia một công ty đã có sẵn.
                    </p>
                    <Link
                        href={ROUTES.EMPLOYER.COMPANY}
                        className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90"
                    >
                        <Building2 className="h-4 w-4" />
                        Tạo công ty ngay
                    </Link>
                </div>
            ) : loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : filteredApplications.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-medium">Không có đơn ứng tuyển nào</h3>
                    <p className="mt-1 text-muted-foreground">Khi có người ứng tuyển, họ sẽ xuất hiện ở đây</p>
                </div>
            ) : (
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Ứng viên</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Vị trí</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Trạng thái</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Ngày ứng tuyển</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {filteredApplications.map((app) => {
                                const StatusIcon = statusConfig[app.status]?.icon || Clock;
                                return (
                                    <tr key={app.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                                                    {app.candidateAvatar ? (
                                                        <img
                                                            src={app.candidateAvatar}
                                                            alt=""
                                                            className="w-9 h-9 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <User className="h-4 w-4 text-primary" />
                                                    )}
                                                </div>
                                                <div>
                                                    <p className="font-medium text-sm">{app.candidateName}</p>
                                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Mail className="h-3 w-3" />
                                                        {app.candidateEmail}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Briefcase className="h-3.5 w-3.5 text-muted-foreground" />
                                                {app.jobTitle}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={cn(
                                                'inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
                                                statusConfig[app.status]?.className || 'bg-gray-500/10 text-gray-500'
                                            )}>
                                                <StatusIcon className="h-3 w-3" />
                                                {statusConfig[app.status]?.label || app.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-muted-foreground">
                                            {new Date(app.appliedAt).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <Link
                                                href={`/employer/applications/${app.id}`}
                                                className="text-sm text-primary hover:underline"
                                            >
                                                Xem chi tiết
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
