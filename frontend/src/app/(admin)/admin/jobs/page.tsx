'use client';

import { useEffect, useState } from 'react';
import { Search, Briefcase, Building2, MapPin, Loader2, Eye, XCircle, CheckCircle, Trash2, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { adminApi, type AdminJobResponse } from '@/lib/api/admin';

// Status badge component
function StatusBadge({ status }: { status: string }) {
    const config = {
        PUBLISHED: { label: 'Đang hiển thị', className: 'bg-green-500/10 text-green-500 border-green-500/20', icon: CheckCircle },
        DRAFT: { label: 'Nháp', className: 'bg-gray-500/10 text-gray-500 border-gray-500/20', icon: Eye },
        CLOSED: { label: 'Đã đóng', className: 'bg-red-500/10 text-red-500 border-red-500/20', icon: XCircle },
        EXPIRED: { label: 'Hết hạn', className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', icon: AlertTriangle },
    }[status] || { label: status, className: 'bg-gray-500/10 text-gray-500 border-gray-500/20', icon: Eye };

    const Icon = config.icon;
    return (
        <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border', config.className)}>
            <Icon className="h-3 w-3" />
            {config.label}
        </span>
    );
}

// Format salary
function formatSalary(min?: number, max?: number): string {
    if (!min && !max) return 'Thỏa thuận';
    const format = (n: number) => {
        if (n >= 1000000) return (n / 1000000).toFixed(0) + 'M';
        if (n >= 1000) return (n / 1000).toFixed(0) + 'K';
        return n.toString();
    };
    if (min && max) return `${format(min)} - ${format(max)} VND`;
    if (min) return `Từ ${format(min)} VND`;
    return `Đến ${format(max!)} VND`;
}

type StatusFilter = 'ALL' | 'PUBLISHED' | 'DRAFT' | 'CLOSED' | 'EXPIRED';

export default function AdminJobsPage() {
    const [jobs, setJobs] = useState<AdminJobResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [confirmDelete, setConfirmDelete] = useState<{ jobId: string; jobTitle: string } | null>(null);

    const fetchJobs = async (keyword?: string, status?: StatusFilter, pageNum = 0) => {
        setLoading(true);
        setError(null);
        try {
            const response = await adminApi.getJobs({
                keyword: keyword || undefined,
                status: status && status !== 'ALL' ? status : undefined,
                page: pageNum,
                size: 10,
            });
            setJobs(response.content);
            setTotalPages(response.totalPages);
            setTotalElements(response.totalElements);
            setPage(response.page);
        } catch (err) {
            setError('Không thể tải danh sách việc làm');
            console.error('Failed to fetch jobs:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchJobs(searchKeyword, statusFilter, 0);
    };

    const handleStatusChange = (status: StatusFilter) => {
        setStatusFilter(status);
        fetchJobs(searchKeyword, status, 0);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 0 && newPage < totalPages) {
            fetchJobs(searchKeyword, statusFilter, newPage);
        }
    };

    const handleToggleJobStatus = async (jobId: string, newStatus: string) => {
        setActionLoading(jobId);
        try {
            await adminApi.toggleJobStatus(jobId, newStatus);
            await fetchJobs(searchKeyword, statusFilter, page);
        } catch (err) {
            console.error('Failed to toggle job status:', err);
            setError('Không thể cập nhật trạng thái việc làm');
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteJob = async (jobId: string) => {
        setActionLoading(jobId);
        setConfirmDelete(null);
        try {
            await adminApi.deleteJob(jobId);
            await fetchJobs(searchKeyword, statusFilter, page);
        } catch (err) {
            console.error('Failed to delete job:', err);
            setError('Không thể xóa việc làm');
        } finally {
            setActionLoading(null);
        }
    };

    const statusTabs: { value: StatusFilter; label: string }[] = [
        { value: 'ALL', label: 'Tất cả' },
        { value: 'PUBLISHED', label: 'Đang hiển thị' },
        { value: 'DRAFT', label: 'Nháp' },
        { value: 'CLOSED', label: 'Đã đóng' },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Briefcase className="h-6 w-6 text-primary" />
                    Quản lý việc làm
                </h1>
                <p className="text-muted-foreground mt-1">
                    Quản lý tất cả tin tuyển dụng trong hệ thống ({totalElements} việc làm)
                </p>
            </div>

            {/* Search + Filter */}
            <div className="space-y-3">
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Tìm theo tên job hoặc công ty..."
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 h-10 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                    >
                        Tìm kiếm
                    </button>
                </form>

                {/* Status tabs */}
                <div className="flex gap-2">
                    {statusTabs.map((tab) => (
                        <button
                            key={tab.value}
                            onClick={() => handleStatusChange(tab.value)}
                            className={cn(
                                'px-4 py-2 rounded-lg text-sm font-medium transition-colors border',
                                statusFilter === tab.value
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-background text-muted-foreground border-border hover:bg-muted'
                            )}
                        >
                            {tab.label}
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

            {/* Delete Confirm Modal */}
            {confirmDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-card rounded-xl border border-border p-6 max-w-md w-full mx-4 shadow-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-full bg-red-500/10">
                                <Trash2 className="h-5 w-5 text-red-500" />
                            </div>
                            <h3 className="text-lg font-semibold">Xóa việc làm</h3>
                        </div>
                        <p className="text-muted-foreground mb-6">
                            Bạn có chắc muốn xóa tin tuyển dụng &quot;{confirmDelete.jobTitle}&quot;? Hành động này không thể hoàn tác.
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setConfirmDelete(null)}
                                className="px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={() => handleDeleteJob(confirmDelete.jobId)}
                                className="px-4 py-2 rounded-lg font-medium bg-red-500 text-white hover:bg-red-600 transition-colors"
                            >
                                Xóa
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Việc làm</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Công ty</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Mức lương</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Trạng thái</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Ngày tạo</th>
                                <th className="text-center px-4 py-3 text-sm font-medium text-muted-foreground">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center">
                                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                        <p className="mt-2 text-sm text-muted-foreground">Đang tải...</p>
                                    </td>
                                </tr>
                            ) : jobs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                                        Không tìm thấy việc làm nào
                                    </td>
                                </tr>
                            ) : (
                                jobs.map((job) => (
                                    <tr key={job.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div>
                                                <p className="font-medium">{job.title}</p>
                                                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                                    {job.location && (
                                                        <span className="flex items-center gap-1">
                                                            <MapPin className="h-3 w-3" /> {job.location}
                                                        </span>
                                                    )}
                                                    <span>{job.jobType?.replace('_', ' ')}</span>
                                                    <span>{job.experienceLevel}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                {job.companyLogo ? (
                                                    <img src={job.companyLogo} alt="" className="w-8 h-8 rounded-lg object-cover" />
                                                ) : (
                                                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                                        <Building2 className="h-4 w-4 text-primary" />
                                                    </div>
                                                )}
                                                <span className="text-sm">{job.companyName || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-sm">
                                            {formatSalary(job.salaryMin, job.salaryMax)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={job.status} />
                                        </td>
                                        <td className="px-4 py-3 text-sm text-muted-foreground">
                                            {new Date(job.createdAt).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-center gap-2">
                                                {actionLoading === job.id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                                ) : (
                                                    <>
                                                        {job.status === 'PUBLISHED' ? (
                                                            <button
                                                                onClick={() => handleToggleJobStatus(job.id, 'CLOSED')}
                                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border border-yellow-500/20 transition-colors"
                                                                title="Đóng tin"
                                                            >
                                                                <XCircle className="h-3.5 w-3.5" />
                                                                Đóng
                                                            </button>
                                                        ) : job.status === 'CLOSED' || job.status === 'DRAFT' ? (
                                                            <button
                                                                onClick={() => handleToggleJobStatus(job.id, 'PUBLISHED')}
                                                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 text-green-500 hover:bg-green-500/20 border border-green-500/20 transition-colors"
                                                                title="Mở lại tin"
                                                            >
                                                                <CheckCircle className="h-3.5 w-3.5" />
                                                                Mở
                                                            </button>
                                                        ) : null}
                                                        <button
                                                            onClick={() => setConfirmDelete({ jobId: job.id, jobTitle: job.title })}
                                                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 transition-colors"
                                                            title="Xóa tin"
                                                        >
                                                            <Trash2 className="h-3.5 w-3.5" />
                                                            Xóa
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                        <p className="text-sm text-muted-foreground">
                            Trang {page + 1} / {totalPages}
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handlePageChange(page - 1)}
                                disabled={page === 0}
                                className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Trước
                            </button>
                            <button
                                onClick={() => handlePageChange(page + 1)}
                                disabled={page >= totalPages - 1}
                                className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                Sau
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
