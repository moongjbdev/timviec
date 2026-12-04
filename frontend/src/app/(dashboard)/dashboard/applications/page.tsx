'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
    FileText,
    Search,
    Clock,
    CheckCircle,
    XCircle,
    Eye,
    Loader2,
    Building2,
    MapPin,
    Briefcase,
    Calendar,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';

interface Application {
    id: string;
    status: 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'REJECTED' | 'HIRED';
    coverLetter?: string;
    createdAt: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    companyLogo?: string;
    jobLocation: string;
    jobSlug?: string;
    jobType: string;
}

const statusConfig = {
    PENDING: { label: 'Chờ xử lý', className: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: Clock },
    REVIEWING: { label: 'Đang xem xét', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20', icon: Eye },
    SHORTLISTED: { label: 'Phù hợp', className: 'bg-green-500/10 text-green-500 border-green-500/20', icon: CheckCircle },
    REJECTED: { label: 'Từ chối', className: 'bg-red-500/10 text-red-500 border-red-500/20', icon: XCircle },
    HIRED: { label: 'Đã tuyển', className: 'bg-purple-500/10 text-purple-500 border-purple-500/20', icon: CheckCircle },
};

type StatusFilter = 'ALL' | 'PENDING' | 'SHORTLISTED' | 'REJECTED';

export default function CandidateApplicationsPage() {
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [searchKeyword, setSearchKeyword] = useState('');

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const response = await apiClient.get('/applications/my');
                const data = response.data.data;
                setApplications(Array.isArray(data) ? data : data.content || []);
            } catch (err) {
                setError('Không thể tải danh sách đơn ứng tuyển');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, []);

    const filteredApplications_Old = applications.filter((app) => {
        const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
        const matchesSearch =
            app.jobTitle.toLowerCase().includes(searchKeyword.toLowerCase()) ||
            app.companyName.toLowerCase().includes(searchKeyword.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const filteredApplications = applications.filter((app) => {
        const currentAppStatus = (app.status || '').toUpperCase();

        let matchesStatus = false;
        if (statusFilter === 'ALL') {
            matchesStatus = true;
        } else if (statusFilter === 'SHORTLISTED') {
            matchesStatus = currentAppStatus === 'SHORTLISTED' || currentAppStatus === 'REVIEWING';
        } else {
            matchesStatus = currentAppStatus === statusFilter;
        }

        const matchesSearch =
            (app.jobTitle || '').toLowerCase().includes(searchKeyword.toLowerCase()) ||
            (app.companyName || '').toLowerCase().includes(searchKeyword.toLowerCase());

        return matchesStatus && matchesSearch;
    });

    const statusCounts = {
        ALL: applications.length,
        PENDING: applications.filter((a) => a.status === 'PENDING').length,
        SHORTLISTED: applications.filter((a) => a.status === 'SHORTLISTED' || a.status === 'REVIEWING').length,
        REJECTED: applications.filter((a) => a.status === 'REJECTED').length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <FileText className="h-6 w-6 text-primary" />
                    Đơn ứng tuyển của tôi
                </h1>
                <p className="text-muted-foreground mt-1">
                    Theo dõi trạng thái các đơn ứng tuyển
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Tìm theo công việc hoặc công ty..."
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
                            {status === 'ALL' ? 'Tất cả' : status === 'SHORTLISTED' ? 'Đang xem xét' : statusConfig[status].label} ({statusCounts[status]})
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

            {/* Applications */}
            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
            ) : filteredApplications.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-medium">Chưa có đơn ứng tuyển nào</h3>
                    <p className="mt-1 text-muted-foreground">Bắt đầu tìm kiếm và ứng tuyển công việc ngay</p>
                    <Link
                        href={ROUTES.JOBS}
                        className="inline-block mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90"
                    >
                        Tìm việc ngay
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredApplications.map((app) => {
                        const StatusIcon = statusConfig[app.status].icon;
                        return (
                            <div
                                key={app.id}
                                className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow"
                            >
                                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                                    {/* Company Logo */}
                                    <div className="w-14 h-14 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                                        {app.companyLogo ? (
                                            <img
                                                src={app.companyLogo}
                                                alt={app.companyName}
                                                className="w-14 h-14 rounded-lg object-cover"
                                            />
                                        ) : (
                                            <Building2 className="h-6 w-6 text-muted-foreground" />
                                        )}
                                    </div>

                                    {/* Job Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                                            <div>
                                                <Link
                                                    href={ROUTES.JOB_DETAIL(app.jobSlug || app.jobId)}
                                                    className="font-semibold text-lg hover:text-primary transition-colors"
                                                >
                                                    {app.jobTitle}
                                                </Link>
                                                <p className="text-muted-foreground">{app.companyName}</p>
                                            </div>
                                            <span className={cn(
                                                'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap',
                                                statusConfig[app.status].className
                                            )}>
                                                <StatusIcon className="h-3.5 w-3.5" />
                                                {statusConfig[app.status].label}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3 mt-3 text-sm text-muted-foreground">
                                            {app.jobLocation && (
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {app.jobLocation}
                                                </span>
                                            )}
                                            <span className="flex items-center gap-1">
                                                <Briefcase className="h-3.5 w-3.5" />
                                                {app.jobType}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Calendar className="h-3.5 w-3.5" />
                                                Ứng tuyển: {new Date(app.createdAt).toLocaleDateString('vi-VN')}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Cover Letter Preview */}
                                {app.coverLetter && (
                                    <div className="mt-4 pt-4 border-t border-border">
                                        <p className="text-sm text-muted-foreground line-clamp-2">
                                            <span className="font-medium text-foreground">Thư xin việc:</span> {app.coverLetter}
                                        </p>
                                    </div>
                                )}
                                {/* Withdraw Button */}
                                {app.status === 'PENDING' && (
                                    <div className="mt-4 pt-4 border-t border-border flex justify-end">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-destructive border-destructive hover:bg-destructive/10 hover:text-destructive"
                                            onClick={() => {
                                                if (window.confirm('Bạn có chắc chắn muốn hủy ứng tuyển?')) {
                                                    apiClient.delete(`/applications/${app.id}`)
                                                        .then(() => {
                                                            setApplications(prev => prev.filter(a => a.id !== app.id));
                                                        })
                                                        .catch((err) => {
                                                            console.error(err);
                                                            alert('Không thể hủy ứng tuyển. Vui lòng thử lại sau.');
                                                        });
                                                }
                                            }}
                                        >
                                            Hủy ứng tuyển
                                        </Button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
