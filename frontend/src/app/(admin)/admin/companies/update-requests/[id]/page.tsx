'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Building2,
    ArrowLeft,
    Loader2,
    Check,
    X,
    FileText,
    Download,
    Calendar,
    User,
    ArrowRight,
    Plus,
    Trash2,
} from 'lucide-react';
import apiClient from '@/lib/api/client';
import { cn } from '@/lib/utils';

// Helper để format date an toàn
const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return null;
        return date.toLocaleDateString('vi-VN');
    } catch {
        return null;
    }
};

interface CompanyInfoChanges {
    name?: string;
    description?: string;
    address?: string;
    website?: string;
    industry?: string;
    companySize?: string;
    email?: string;
    phone?: string;
}

interface DocumentChange {
    action: 'ADD' | 'DELETE' | 'KEEP';
    documentType: string;
    originalName?: string;
    tempFilePath?: string;
    existingDocumentId?: string;
}

interface UpdateRequestDetail {
    id: string;
    companyId: string;
    companyName: string;
    requesterId: string;
    requesterName: string;
    infoChanges?: CompanyInfoChanges;
    documentChanges?: DocumentChange[];
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    adminNote?: string;
    createdAt: string;
    processedAt?: string;
}

interface CompanyDetail {
    id: string;
    name: string;
    description?: string;
    logoUrl?: string;
    address?: string;
    website?: string;
    industry?: string;
    companySize?: string;
    email?: string;
    phone?: string;
    documents?: Array<{
        id: string;
        documentType: string;
        originalName: string;
        filePath: string;
        downloadUrl?: string;
    }>;
}

const infoLabels: Record<string, string> = {
    name: 'Tên công ty',
    description: 'Mô tả',
    address: 'Địa chỉ',
    website: 'Website',
    industry: 'Lĩnh vực',
    companySize: 'Quy mô',
    email: 'Email',
    phone: 'Điện thoại',
};

const documentTypeLabels: Record<string, string> = {
    BUSINESS_LICENSE: 'Giấy phép kinh doanh',
    TAX_REGISTRATION: 'Đăng ký thuế',
    ID_CARD: 'CMND/CCCD',
    OTHER: 'Khác',
};

export default function UpdateRequestDetailPage() {
    const params = useParams();
    const router = useRouter();
    const requestId = params.id as string;

    const [request, setRequest] = useState<UpdateRequestDetail | null>(null);
    const [company, setCompany] = useState<CompanyDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch update request detail
                const requestResponse = await apiClient.get(`/companies/admin/update-requests/${requestId}`);
                const requestData = requestResponse.data.data;
                setRequest(requestData);

                // Fetch current company data
                if (requestData.companyId) {
                    const companyResponse = await apiClient.get(`/companies/${requestData.companyId}/detail`);
                    setCompany(companyResponse.data.data);
                }
            } catch (err) {
                setError('Không thể tải thông tin yêu cầu');
                console.error('Failed to fetch data:', err);
            } finally {
                setLoading(false);
            }
        };

        if (requestId) {
            fetchData();
        }
    }, [requestId]);

    const handleProcess = async (approve: boolean, reason?: string) => {
        setProcessing(true);
        try {
            await apiClient.post(`/companies/admin/update-requests/${requestId}/process`, {
                approved: approve,
                adminNote: reason || (approve ? 'Đã duyệt bởi Admin' : 'Không được chấp nhận'),
            });
            router.push('/admin/companies?tab=update-requests');
        } catch (err) {
            console.error('Failed to process request:', err);
            setError('Không thể xử lý yêu cầu');
        } finally {
            setProcessing(false);
        }
    };

    const handleDownload = async (doc: { filePath: string; downloadUrl?: string; originalName?: string }) => {
        try {
            let downloadUrl = doc.downloadUrl;

            if (!downloadUrl && doc.filePath) {
                const response = await apiClient.get('/files/download', {
                    params: { path: doc.filePath, expiry: 15 }
                });
                downloadUrl = response.data.data.downloadUrl;
            }

            if (!downloadUrl) {
                console.error('No download URL available');
                return;
            }

            // Fetch file and trigger download
            const fileResponse = await fetch(downloadUrl);
            const blob = await fileResponse.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = doc.originalName || 'document';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Failed to download:', err);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !request) {
        return (
            <div className="space-y-4">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </button>
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error || 'Không tìm thấy yêu cầu'}
                </div>
            </div>
        );
    }

    const infoChanges = request.infoChanges || {};
    const documentChanges = (request.documentChanges || []).filter(d => d.action !== 'KEEP');

    return (
        <div className="space-y-6 max-w-5xl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </button>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-500/10 text-blue-600 border border-blue-500/20">
                    Yêu cầu cập nhật
                </span>
            </div>

            {/* Request Info */}
            <div className="bg-card rounded-xl border border-border p-6">
                <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                        <h1 className="text-xl font-bold">{request.companyName}</h1>
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <User className="h-4 w-4" />
                                {request.requesterName}
                            </span>
                            <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {formatDate(request.createdAt) || 'N/A'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Info Changes */}
            {Object.keys(infoChanges).filter(k => (infoChanges as any)[k]).length > 0 && (
                <div className="bg-card rounded-xl border border-border p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-blue-500" />
                        Thay đổi thông tin
                    </h3>
                    <div className="space-y-4">
                        {Object.entries(infoChanges)
                            .filter(([_, value]) => value !== null && value !== undefined)
                            .map(([key, newValue]) => {
                                const oldValue = company ? (company as any)[key] : null;
                                return (
                                    <div key={key} className="p-4 rounded-lg bg-muted/50">
                                        <p className="text-sm font-medium text-muted-foreground mb-2">
                                            {infoLabels[key] || key}
                                        </p>
                                        <div className="flex items-start gap-4">
                                            <div className="flex-1">
                                                <p className="text-xs text-muted-foreground mb-1">Hiện tại</p>
                                                <p className={cn(
                                                    "text-sm p-2 rounded bg-background border",
                                                    oldValue ? "" : "text-muted-foreground italic"
                                                )}>
                                                    {oldValue || '(Trống)'}
                                                </p>
                                            </div>
                                            <ArrowRight className="h-5 w-5 text-muted-foreground mt-6 shrink-0" />
                                            <div className="flex-1">
                                                <p className="text-xs text-muted-foreground mb-1">Thay đổi thành</p>
                                                <p className="text-sm p-2 rounded bg-green-500/10 border border-green-500/20 text-green-700">
                                                    {newValue}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </div>
            )}

            {/* Document Changes */}
            {documentChanges.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-purple-500" />
                        Thay đổi tài liệu
                    </h3>
                    <div className="space-y-3">
                        {documentChanges.map((change, index) => (
                            <div
                                key={index}
                                className={cn(
                                    "flex items-center justify-between p-3 rounded-lg",
                                    change.action === 'ADD' ? "bg-green-500/10 border border-green-500/20" : "bg-red-500/10 border border-red-500/20"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    {change.action === 'ADD' ? (
                                        <Plus className="h-5 w-5 text-green-600" />
                                    ) : (
                                        <Trash2 className="h-5 w-5 text-red-600" />
                                    )}
                                    <div>
                                        <p className="font-medium text-sm">{change.originalName || 'Tài liệu'}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {documentTypeLabels[change.documentType] || change.documentType}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {change.action === 'ADD' && change.tempFilePath && (
                                        <button
                                            onClick={() => handleDownload({
                                                filePath: change.tempFilePath!,
                                                originalName: change.originalName
                                            })}
                                            className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                            title="Tải xuống để xem"
                                        >
                                            <Download className="h-4 w-4" />
                                        </button>
                                    )}
                                    <span className={cn(
                                        "text-xs font-medium px-2 py-1 rounded",
                                        change.action === 'ADD' ? "bg-green-500/20 text-green-700" : "bg-red-500/20 text-red-700"
                                    )}>
                                        {change.action === 'ADD' ? 'Thêm mới' : 'Xóa'}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Current Documents */}
            {company?.documents && company.documents.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        Tài liệu hiện tại
                    </h3>
                    <div className="space-y-3">
                        {company.documents.map((doc) => (
                            <div
                                key={doc.id}
                                className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                            >
                                <div className="flex items-center gap-3">
                                    <FileText className="h-5 w-5 text-muted-foreground" />
                                    <div>
                                        <p className="font-medium text-sm">{doc.originalName}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {documentTypeLabels[doc.documentType] || doc.documentType}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleDownload(doc)}
                                    className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                    title="Tải xuống"
                                >
                                    <Download className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-4 p-6 bg-card rounded-xl border border-border">
                <button
                    onClick={() => handleProcess(true)}
                    disabled={processing}
                    className="flex-1 py-3 rounded-lg bg-green-500 text-white font-medium hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                    Phê duyệt yêu cầu
                </button>
                <button
                    onClick={() => setShowRejectModal(true)}
                    disabled={processing}
                    className="flex-1 py-3 rounded-lg bg-red-500 text-white font-medium hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    <X className="h-5 w-5" />
                    Từ chối
                </button>
            </div>

            {/* Reject Modal */}
            {showRejectModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-card rounded-xl border border-border p-6 w-full max-w-md mx-4 shadow-xl">
                        <h3 className="text-lg font-semibold mb-4">Từ chối yêu cầu cập nhật</h3>
                        <textarea
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Nhập lý do từ chối..."
                            className="w-full h-24 p-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                        />
                        <div className="flex justify-end gap-3 mt-4">
                            <button
                                onClick={() => {
                                    setShowRejectModal(false);
                                    setRejectReason('');
                                }}
                                className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={() => handleProcess(false, rejectReason)}
                                disabled={processing}
                                className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Từ chối'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
