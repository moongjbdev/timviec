'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Search,
    User,
    Calendar,
    FileText,
    MoreVertical,
    Eye,
    Download,
    Loader2,
    CheckCircle,
    XCircle,
    Clock,
    MessageSquare,
    Briefcase
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';
import { toast } from 'sonner';

// Same enum as Application Detail
type ApplicationStatus = 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'HIRED' | 'REJECTED';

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
    status: ApplicationStatus;
    appliedAt: string;
}

const STATUS_CONFIG: Record<ApplicationStatus, { label: string; color: string; icon: any }> = {
    PENDING: { label: 'Mới nộp', color: 'text-yellow-600 bg-yellow-50 border-yellow-200', icon: Clock },
    REVIEWING: { label: 'Đang xem xét', color: 'text-blue-600 bg-blue-50 border-blue-200', icon: FileText },
    SHORTLISTED: { label: 'Vào danh sách ngắn', color: 'text-indigo-600 bg-indigo-50 border-indigo-200', icon: CheckCircle },
    INTERVIEW: { label: 'Phỏng vấn', color: 'text-purple-600 bg-purple-50 border-purple-200', icon: MessageSquare },
    OFFERED: { label: 'Đề nghị', color: 'text-green-600 bg-green-50 border-green-200', icon: CheckCircle },
    HIRED: { label: 'Đã tuyển', color: 'text-teal-600 bg-teal-50 border-teal-200', icon: Briefcase },
    REJECTED: { label: 'Từ chối', color: 'text-red-600 bg-red-50 border-red-200', icon: XCircle },
};

export default function JobApplicationsPage() {
    const params = useParams();
    const router = useRouter();
    const jobId = params.id as string;

    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');

    useEffect(() => {
        const fetchApplications = async () => {
            setLoading(true);
            try {
                const response = await apiClient.get(`/applications/jobs/${jobId}`);
                const data = response.data.data;
                setApplications(data || []);
            } catch (err: any) {
                console.error('Failed to fetch applications:', err);
                setError(err.response?.data?.message || 'Không thể tải danh sách ứng viên');
            } finally {
                setLoading(false);
            }
        };

        if (jobId) {
            fetchApplications();
        }
    }, [jobId]);

    const filteredApplications = applications.filter(app => {
        const matchesSearch = app.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.candidateEmail.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || app.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const stats = {
        total: applications.length,
        pending: applications.filter(a => a.status === 'PENDING').length,
        interview: applications.filter(a => a.status === 'INTERVIEW').length,
        hired: applications.filter(a => a.status === 'HIRED').length,
    };

    const handleDownloadCV = async (cvFilePath: string, cvOriginalName: string) => {
        try {
            const res = await apiClient.get('/files/download', {
                params: { path: cvFilePath, expiry: 15 }
            });
            const downloadUrl = res.data.data.downloadUrl;

            const fileResponse = await fetch(downloadUrl);
            const blob = await fileResponse.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = cvOriginalName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Failed to download CV:', error);
            toast.error('Không thể tải CV');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <div className="p-4 rounded-full bg-destructive/10 text-destructive">
                    <XCircle className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold">Đã xảy ra lỗi</h3>
                <p className="text-muted-foreground">{error}</p>
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-input hover:bg-accent transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại danh sách tin
                </button>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    Danh sách ứng viên
                    <span className="text-xl font-normal text-muted-foreground">
                        {applications.length > 0 ? `- ${applications[0].jobTitle}` : ''}
                    </span>
                </h1>
                <div className="flex gap-4 mt-4">
                    <div className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                        Tổng: {stats.total}
                    </div>
                    <div className="bg-yellow-50 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                        Mới nộp: {stats.pending}
                    </div>
                    <div className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                        Phỏng vấn: {stats.interview}
                    </div>
                    <div className="bg-teal-50 text-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                        Đã tuyển: {stats.hired}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Tìm theo tên hoặc email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="h-10 px-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="PENDING">Mới nộp</option>
                    <option value="REVIEWING">Đang xem xét</option>
                    <option value="SHORTLISTED">Vào danh sách ngắn</option>
                    <option value="INTERVIEW">Phỏng vấn</option>
                    <option value="OFFERED">Đề nghị</option>
                    <option value="HIRED">Đã tuyển</option>
                    <option value="REJECTED">Từ chối</option>
                </select>
            </div>

            {/* List */}
            {filteredApplications.length === 0 ? (
                <div className="text-center py-12 bg-card rounded-xl border border-border">
                    <User className="h-12 w-12 mx-auto text-muted-foreground/50" />
                    <h3 className="mt-4 text-lg font-medium">Không tìm thấy ứng viên</h3>
                    <p className="mt-1 text-muted-foreground">Chưa có ứng viên nào cho tin tuyển dụng này hoặc bộ lọc không khớp.</p>
                </div>
            ) : (
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/50 border-b border-border">
                                <tr>
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm w-[30%]">Ứng viên</th>
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Trạng thái</th>
                                    <th className="text-left py-3 px-4 font-medium text-muted-foreground text-sm">Ngày nộp</th>
                                    <th className="text-right py-3 px-4 font-medium text-muted-foreground text-sm">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredApplications.map((app) => {
                                    const StatusIcon = STATUS_CONFIG[app.status].icon;
                                    return (
                                        <tr key={app.id} className="border-b border-border last:border-0 hover:bg-muted/50 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0">
                                                        {app.candidateAvatar ? (
                                                            <img src={app.candidateAvatar} alt={app.candidateName} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <User className="h-5 w-5 text-muted-foreground" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-medium truncate">{app.candidateName}</div>
                                                        <div className="text-sm text-muted-foreground truncate">{app.candidateEmail}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4">
                                                <span className={cn('inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border', STATUS_CONFIG[app.status].color)}>
                                                    <StatusIcon className="h-3.5 w-3.5" />
                                                    {STATUS_CONFIG[app.status].label}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-sm text-muted-foreground">
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    {new Date(app.appliedAt).toLocaleDateString('vi-VN')}
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleDownloadCV(app.cvFilePath, app.cvOriginalName)}
                                                        className="p-2 rounded-lg hover:bg-background border border-transparent hover:border-border text-muted-foreground transition-colors"
                                                        title="Tải CV"
                                                    >
                                                        <Download className="h-4 w-4" />
                                                    </button>
                                                    <Link
                                                        href={`/employer/applications/${app.id}`}
                                                        className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors font-medium text-sm flex items-center gap-1"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                        Chi tiết
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
