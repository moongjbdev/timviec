'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Clock,
    FileText,
    MessageSquare,
    CheckCircle,
    XCircle,
    Briefcase,
    User,
    Mail,
    Download,
    Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { toast } from 'sonner';

// Enum matching backend
type ApplicationStatus = 'PENDING' | 'REVIEWING' | 'SHORTLISTED' | 'INTERVIEW' | 'OFFERED' | 'HIRED' | 'REJECTED';

interface ApplicationDetail {
    id: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    companyLogo: string;
    candidateId: string;
    candidateName: string;
    candidateEmail: string;
    candidateAvatar: string;
    cvId: string;
    cvOriginalName: string;
    cvFilePath: string; // Url to download/view
    contactEmail: string;
    coverLetter: string;
    status: ApplicationStatus;
    recruiterNotes: string;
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

export default function ApplicationDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [application, setApplication] = useState<ApplicationDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [notes, setNotes] = useState('');

    useEffect(() => {
        const fetchApplication = async () => {
            try {
                const response = await apiClient.get(`/applications/recruiter/${id}`);
                const data = response.data.data;
                setApplication(data);
                setNotes(data.recruiterNotes || '');
            } catch (err: any) {
                console.error('Failed to fetch application:', err);
                setError(err.response?.data?.message || 'Không thể tải thông tin đơn ứng tuyển');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchApplication();
        }
    }, [id]);

    const handleStatusChange = async (newStatus: ApplicationStatus) => {
        if (!application) return;
        setUpdating(true);
        try {
            const response = await apiClient.patch(`/applications/${id}/status`, {
                status: newStatus,
                recruiterNotes: notes
            });
            setApplication(prev => prev ? { ...prev, status: newStatus, recruiterNotes: notes } : null);
            toast.success('Cập nhật trạng thái thành công');
        } catch (err: any) {
            console.error('Failed to update status:', err);
            toast.error(err.response?.data?.message || 'Không thể cập nhật trạng thái');
        } finally {
            setUpdating(false);
        }
    };

    const handleNotesSave = async () => {
        if (!application) return;
        setUpdating(true);
        try {
            // We use the same endpoint to save notes (by keeping status same)
            const response = await apiClient.patch(`/applications/${id}/status`, {
                status: application.status,
                recruiterNotes: notes
            });
            setApplication(prev => prev ? { ...prev, recruiterNotes: notes } : null);
            toast.success('Đã lưu ghi chú');
        } catch (err: any) {
            console.error('Failed to save notes:', err);
            toast.error(err.response?.data?.message || 'Không thể lưu ghi chú');
        } finally {
            setUpdating(false);
        }
    }

    const handleDownloadCV = async () => {
        if (!application) return;
        try {
            const res = await apiClient.get('/files/download', {
                params: { path: application.cvFilePath, expiry: 15 }
            });
            const downloadUrl = res.data.data.downloadUrl;

            const fileResponse = await fetch(downloadUrl);
            const blob = await fileResponse.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = application.cvOriginalName;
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

    if (error || !application) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <div className="p-4 rounded-full bg-destructive/10 text-destructive">
                    <XCircle className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-semibold">Đã xảy ra lỗi</h3>
                <p className="text-muted-foreground">{error || 'Không tìm thấy đơn ứng tuyển'}</p>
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

    const StatusIcon = STATUS_CONFIG[application.status].icon;

    return (
        <div className="space-y-6 pb-12">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                    onClick={() => router.back()}
                    className="p-2 -ml-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="flex-1">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        Ứng tuyển vào <Link href={`/jobs/${application.jobId}`} className="font-medium text-primary hover:underline">{application.jobTitle}</Link>
                    </div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        Đơn ứng tuyển từ {application.candidateName}
                    </h1>
                </div>
                <div className={cn("px-3 py-1.5 rounded-full border text-sm font-medium flex items-center gap-1.5", STATUS_CONFIG[application.status].color)}>
                    <StatusIcon className="h-4 w-4" />
                    {STATUS_CONFIG[application.status].label}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: Candidate Info */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-card rounded-xl border border-border p-6 space-y-6">
                        <div className="flex flex-col items-center text-center">
                            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4 overflow-hidden">
                                {application.candidateAvatar ? (
                                    <img src={application.candidateAvatar} alt={application.candidateName} className="w-full h-full object-cover" />
                                ) : (
                                    <User className="h-10 w-10 text-muted-foreground" />
                                )}
                            </div>
                            <h3 className="text-xl font-bold">{application.candidateName}</h3>
                            <p className="text-sm text-muted-foreground mt-1">Đã ứng tuyển {new Date(application.appliedAt).toLocaleDateString('vi-VN')}</p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-sm">
                                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                                <a href={`mailto:${application.candidateEmail}`} className="hover:text-primary truncate" title={application.candidateEmail}>
                                    {application.candidateEmail}
                                </a>
                            </div>

                            <div className="pt-4 border-t border-border">
                                <h4 className="font-medium mb-3 flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-primary" />
                                    CV đính kèm
                                </h4>
                                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-border">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                                            <span className="text-xs font-bold">PDF</span>
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium truncate" title={application.cvOriginalName}>
                                                {application.cvOriginalName}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleDownloadCV}
                                        className="p-2 rounded-md hover:bg-background transition-colors text-muted-foreground hover:text-primary"
                                        title="Tải xuống CV"
                                    >
                                        <Download className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Actions (Status) */}
                    <div className="bg-card rounded-xl border border-border p-6">
                        <h4 className="font-semibold mb-4">Trạng thái đơn</h4>
                        <div className="space-y-2">
                            {(['PENDING', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED'] as ApplicationStatus[]).map((status) => (
                                <button
                                    key={status}
                                    onClick={() => handleStatusChange(status)}
                                    disabled={updating}
                                    className={cn(
                                        "w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all border",
                                        application.status === status
                                            ? STATUS_CONFIG[status].color
                                            : "hover:bg-muted border-transparent hover:border-border text-muted-foreground"
                                    )}
                                >
                                    <span className="flex items-center gap-2">
                                        {(() => {
                                            const Icon = STATUS_CONFIG[status].icon;
                                            return Icon ? <Icon className="h-4 w-4" /> : null;
                                        })()}
                                        {STATUS_CONFIG[status].label}
                                    </span>
                                    {application.status === status && <CheckCircle className="h-4 w-4" />}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Application Details */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Cover Letter */}
                    <div className="bg-card rounded-xl border border-border p-6">
                        <h4 className="font-semibold text-lg mb-4 flex items-center gap-2">
                            <MessageSquare className="h-5 w-5 text-primary" />
                            Thư giới thiệu (Cover Letter)
                        </h4>
                        <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                            {application.coverLetter || "Ứng viên không nhập thư giới thiệu."}
                        </div>
                    </div>

                    {/* Recruiter Notes */}
                    <div className="bg-card rounded-xl border border-border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h4 className="font-semibold text-lg flex items-center gap-2">
                                <FileText className="h-5 w-5 text-primary" />
                                Ghi chú nội bộ
                            </h4>
                            <button
                                onClick={handleNotesSave}
                                disabled={updating || notes === application.recruiterNotes}
                                className="text-sm font-medium text-primary hover:underline disabled:opacity-50"
                            >
                                Lưu ghi chú
                            </button>
                        </div>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Nhập ghi chú về ứng viên này (chỉ bạn mới thấy)..."
                            className="w-full min-h-[120px] p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-y"
                        />
                        <p className="text-xs text-muted-foreground mt-2">
                            Ghi chú này giúp bạn và team theo dõi tiến trình tuyển dụng. Ứng viên sẽ không thấy nội dung này.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
