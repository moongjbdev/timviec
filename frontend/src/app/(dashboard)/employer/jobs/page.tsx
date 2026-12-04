'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    Briefcase,
    Plus,
    Search,
    MoreVertical,
    Edit,
    Trash2,
    Eye,
    CheckCircle,
    FileEdit,
    XCircle,
    Loader2,
    MapPin,
    Users,
    Building2,
    PlayCircle,
    StopCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';
import ConfirmModal from '@/components/ui/ConfirmModal';

interface RecruiterJob {
    id: string;
    title: string;
    slug: string;
    location: string;
    jobType: string;
    experienceLevel: string;
    salaryMin?: number;
    salaryMax?: number;
    status: 'DRAFT' | 'PUBLISHED' | 'CLOSED';
    applicationsCount: number;
    viewCount: number; // Frontend uses viewCount but JobResponse has viewsCount, check mapping?
    // Actually looking at JobResponse.java: private Integer viewsCount;
    // But apiClient might return it as viewsCount? 
    // Let's check api/client.ts or just rely on what we see. 
    // The previous code used viewCount, maybe backend maps it? 
    // Wait, JobResponse has `viewsCount`. Frontend `Job` type has `viewsCount`.
    // RecruiterJob should probably use `viewsCount` if that's what API returns.
    // Let's assume the API returns `viewsCount` now based on my JobResponse.java view.
    viewsCount: number;
    createdAt: string;
    expiresAt?: string;
}

// Status badge
function StatusBadge({ status }: { status: string }) {
    const config = {
        DRAFT: { label: 'Bản nháp', icon: FileEdit, className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' },
        PUBLISHED: { label: 'Đang tuyển', icon: CheckCircle, className: 'bg-green-500/10 text-green-500 border-green-500/20' }, // Changed to PUBLISHED
        CLOSED: { label: 'Đã đóng', icon: XCircle, className: 'bg-red-500/10 text-red-500 border-red-500/20' },
    }[status] || { label: status, icon: FileEdit, className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' };

    const Icon = config.icon;
    return (
        <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border', config.className)}>
            <Icon className="h-3.5 w-3.5" />
            {config.label}
        </span>
    );
}

// Format salary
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

export default function EmployerJobsPage() {
    const [jobs, setJobs] = useState<RecruiterJob[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [noCompany, setNoCompany] = useState(false);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [activeMenu, setActiveMenu] = useState<string | null>(null);
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'DRAFT' | 'CLOSED'>('ALL');
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        type: 'DELETE' | 'CLOSE' | null;
        jobId: string | null;
        title: string;
        message: string;
    }>({
        isOpen: false,
        type: null,
        jobId: null,
        title: '',
        message: '',
    });

    const fetchJobs = async () => {
        setLoading(true);
        setError(null);
        setNoCompany(false);
        try {
            const response = await apiClient.get('/jobs/my');
            const data = response.data.data;
            setJobs(Array.isArray(data) ? data : data.content || []);
        } catch (err: unknown) {
            const error = err as { response?: { status?: number; data?: { message?: string } } };
            if (error.response?.status === 400 && error.response?.data?.message?.includes("don't belong to any company")) {
                setNoCompany(true);
            } else {
                setError('Không thể tải danh sách tin tuyển dụng');
                console.error('Failed to fetch jobs:', err);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleDelete = (jobId: string) => {
        setConfirmModal({
            isOpen: true,
            type: 'DELETE',
            jobId,
            title: 'Xóa tin tuyển dụng?',
            message: 'Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa tin tuyển dụng này không?',
        });
        setActiveMenu(null);
    };

    const handleClose = (jobId: string) => {
        setConfirmModal({
            isOpen: true,
            type: 'CLOSE',
            jobId,
            title: 'Đóng tin tuyển dụng?',
            message: 'Ứng viên sẽ không thể nộp hồ sơ vào tin này nữa. Bạn có chắc chắn muốn đóng không?',
        });
        setActiveMenu(null);
    };

    const onConfirmAction = async () => {
        if (!confirmModal.jobId || !confirmModal.type) return;

        setActionLoading(confirmModal.jobId);
        try {
            if (confirmModal.type === 'DELETE') {
                await apiClient.delete(`/jobs/${confirmModal.jobId}`);
                setJobs(jobs.filter(j => j.id !== confirmModal.jobId));
                // Optional: Toast success
            } else if (confirmModal.type === 'CLOSE') {
                const response = await apiClient.post(`/jobs/${confirmModal.jobId}/close`);
                const updatedJob = response.data.data;
                setJobs(jobs.map(j => j.id === confirmModal.jobId ? updatedJob : j));
            }
        } catch (err) {
            console.error(`Failed to ${confirmModal.type} job:`, err);
            // Optional: Toast error (we can add toast later if needed, user just asked for confirm alert primarily)
            alert('Có lỗi xảy ra, vui lòng thử lại.');
        } finally {
            setActionLoading(null);
            setConfirmModal(prev => ({ ...prev, isOpen: false }));
        }
    };

    const handlePublish = async (jobId: string) => {
        setActionLoading(jobId);
        try {
            const response = await apiClient.post(`/jobs/${jobId}/publish`);
            const updatedJob = response.data.data;
            setJobs(jobs.map(j => j.id === jobId ? updatedJob : j));
        } catch (err) {
            console.error('Failed to publish job:', err);
            alert('Không thể đăng tin');
        } finally {
            setActionLoading(null);
            setActiveMenu(null);
        }
    };

    const filteredJobs = jobs.filter(job => {
        const matchesKeyword = job.title.toLowerCase().includes(searchKeyword.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || job.status === statusFilter;
        return matchesKeyword && matchesStatus;
    });

    const stats = {
        ALL: jobs.length,
        PUBLISHED: jobs.filter(j => j.status === 'PUBLISHED').length,
        DRAFT: jobs.filter(j => j.status === 'DRAFT').length,
        CLOSED: jobs.filter(j => j.status === 'CLOSED').length,
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Briefcase className="h-6 w-6 text-primary" />
                        Tin tuyển dụng
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Quản lý các tin tuyển dụng của bạn
                    </p>
                </div>
                <Link
                    href={ROUTES.EMPLOYER.NEW_JOB}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                >
                    <Plus className="h-4 w-4" />
                    Đăng tin mới
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex p-1 bg-muted rounded-lg overflow-x-auto max-w-full">
                    {(['ALL', 'PUBLISHED', 'DRAFT', 'CLOSED'] as const).map((status) => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={cn(
                                'px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap',
                                statusFilter === status
                                    ? 'bg-background text-foreground shadow-sm'
                                    : 'text-muted-foreground hover:bg-background/50'
                            )}
                        >
                            {status === 'ALL' ? 'Tất cả' :
                                status === 'PUBLISHED' ? 'Đang tuyển' :
                                    status === 'DRAFT' ? 'Bản nháp' : 'Đã đóng'}
                            <span className="ml-2 text-xs opacity-70">
                                ({stats[status]})
                            </span>
                        </button>
                    ))}
                </div>

                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Tìm kiếm..."
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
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
                        Để đăng tin tuyển dụng, bạn cần tạo công ty mới hoặc gửi yêu cầu tham gia một công ty đã có sẵn.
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
                    <span className="ml-2 text-muted-foreground">Đang tải...</span>
                </div>
            ) : filteredJobs.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                    <Briefcase className="h-12 w-12 mx-auto text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-medium">Không tìm thấy tin tuyển dụng</h3>
                    <p className="mt-1 text-muted-foreground">Thử thay đổi bộ lọc hoặc tạo tin mới</p>
                    {statusFilter === 'ALL' && !searchKeyword && (
                        <Link
                            href={ROUTES.EMPLOYER.NEW_JOB}
                            className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90"
                        >
                            <Plus className="h-4 w-4" />
                            Đăng tin mới
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid gap-4">
                    {filteredJobs.map((job) => (
                        <div
                            key={job.id}
                            className="bg-card rounded-xl border border-border p-5 hover:shadow-md transition-shadow"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                {/* Job Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start gap-3">
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-lg truncate group flex items-center gap-2">
                                                <Link href={`/employer/jobs/${job.id}/edit`} className="hover:text-primary transition-colors">
                                                    {job.title}
                                                </Link>
                                            </h3>
                                            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {job.location || 'Chưa xác định'}
                                                </span>
                                                <span>{job.jobType}</span>
                                                <span>{formatSalary(job.salaryMin, job.salaryMax)}</span>
                                            </div>
                                        </div>
                                        <StatusBadge status={job.status} />
                                    </div>

                                    {/* Stats */}
                                    <div className="flex items-center gap-6 mt-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Users className="h-4 w-4 text-primary" />
                                            <span className="font-medium">{job.applicationsCount || 0}</span>
                                            <span className="text-muted-foreground">ứng viên</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <Eye className="h-4 w-4 text-muted-foreground" />
                                            <span className="font-medium">{job.viewsCount || 0}</span>
                                            <span className="text-muted-foreground">lượt xem</span>
                                        </div>
                                        <span className="text-sm text-muted-foreground">
                                            Đăng ngày {new Date(job.createdAt).toLocaleDateString('vi-VN')}
                                        </span>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="relative">
                                    <button
                                        onClick={() => setActiveMenu(activeMenu === job.id ? null : job.id)}
                                        className="p-2 rounded-lg hover:bg-muted transition-colors"
                                    >
                                        <MoreVertical className="h-5 w-5 text-muted-foreground" />
                                    </button>

                                    {activeMenu === job.id && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-10"
                                                onClick={() => setActiveMenu(null)}
                                            />
                                            <div className="absolute right-0 top-full mt-1 w-48 bg-card rounded-lg border border-border shadow-lg z-20 py-1">
                                                <Link
                                                    href={`/employer/jobs/${job.id}/applications`}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors"
                                                    onClick={() => setActiveMenu(null)}
                                                >
                                                    <Users className="h-4 w-4" />
                                                    Xem ứng viên
                                                </Link>

                                                {job.status === 'DRAFT' && (
                                                    <button
                                                        onClick={() => handlePublish(job.id)}
                                                        disabled={actionLoading === job.id}
                                                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-green-600 hover:bg-green-500/10 transition-colors"
                                                    >
                                                        {actionLoading === job.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
                                                        Đăng tin
                                                    </button>
                                                )}

                                                {job.status === 'PUBLISHED' && (
                                                    <button
                                                        onClick={() => handleClose(job.id)}
                                                        disabled={actionLoading === job.id}
                                                        className="flex items-center gap-2 w-full px-3 py-2 text-sm text-orange-600 hover:bg-orange-500/10 transition-colors"
                                                    >
                                                        {actionLoading === job.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <StopCircle className="h-4 w-4" />}
                                                        Đóng tin
                                                    </button>
                                                )}

                                                <Link
                                                    href={`/employer/jobs/${job.id}/edit`}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-muted transition-colors"
                                                    onClick={() => setActiveMenu(null)}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                    Chỉnh sửa
                                                </Link>
                                                <div className="h-px bg-border my-1" />
                                                <button
                                                    onClick={() => handleDelete(job.id)}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                    Xóa
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={onConfirmAction}
                title={confirmModal.title}
                message={confirmModal.message}
                variant={confirmModal.type === 'DELETE' ? 'danger' : 'primary'}
                isLoading={!!actionLoading && actionLoading === confirmModal.jobId}
                confirmText={confirmModal.type === 'DELETE' ? 'Xóa' : 'Đóng tin'}
            />
        </div>
    );
}
