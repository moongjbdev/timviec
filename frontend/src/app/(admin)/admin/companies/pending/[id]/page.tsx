'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Building2,
    ArrowLeft,
    Loader2,
    Check,
    X,
    Globe,
    MapPin,
    Users,
    Mail,
    Phone,
    FileText,
    Download,
    Calendar,
    User,
    ExternalLink,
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

interface CompanyDocument {
    id: string;
    documentType: string;
    originalName: string;
    filePath: string;
    downloadUrl?: string;
    fileSize?: number;
    contentType?: string;
    createdAt?: string;
}

interface CompanyDetail {
    id: string;
    name: string;
    description?: string;
    logoUrl?: string;
    bannerUrl?: string;
    coverImageUrl?: string;
    website?: string;
    address?: string;
    industry?: string;
    companySize?: string;
    email?: string;
    phone?: string;
    status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
    verified: boolean;
    documents?: CompanyDocument[];
    createdAt?: string;
    ownerName?: string;
    ownerEmail?: string;
}

const documentTypeLabels: Record<string, string> = {
    BUSINESS_LICENSE: 'Giấy phép kinh doanh',
    TAX_REGISTRATION: 'Đăng ký thuế',
    ID_CARD: 'CMND/CCCD',
    OTHER: 'Khác',
};

export default function PendingCompanyDetailPage() {
    const params = useParams();
    const router = useRouter();
    const companyId = params.id as string;

    const [company, setCompany] = useState<CompanyDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);

    useEffect(() => {
        const fetchCompany = async () => {
            try {
                const response = await apiClient.get(`/companies/${companyId}/detail`);
                setCompany(response.data.data);
            } catch (err) {
                setError('Không thể tải thông tin công ty');
                console.error('Failed to fetch company:', err);
            } finally {
                setLoading(false);
            }
        };

        if (companyId) {
            fetchCompany();
        }
    }, [companyId]);

    const handleVerify = async (approve: boolean, reason?: string) => {
        setProcessing(true);
        try {
            await apiClient.post(`/companies/admin/${companyId}/verify`, {
                approved: approve,
                adminNote: reason || (approve ? 'Đã xác thực bởi Admin' : 'Không đủ điều kiện'),
            });
            router.push('/admin/companies?tab=pending');
        } catch (err) {
            console.error('Failed to verify company:', err);
            setError('Không thể xử lý yêu cầu');
        } finally {
            setProcessing(false);
        }
    };

    const handleDownload = async (doc: CompanyDocument) => {
        try {
            let downloadUrl = doc.downloadUrl;

            // Get signed URL if not available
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

    if (error || !company) {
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
                    {error || 'Không tìm thấy công ty'}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl">
            {/* Header */}
            <div className="flex items-center justify-between">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </button>
                <span className="px-3 py-1 rounded-full text-sm font-medium bg-amber-500/10 text-amber-600 border border-amber-500/20">
                    Chờ duyệt
                </span>
            </div>

            {/* Company Card */}
            <div className="bg-card rounded-xl border border-border overflow-hidden">
                {/* Banner */}
                {company.bannerUrl && (
                    <div className="h-40 bg-gradient-to-r from-primary/20 to-primary/5">
                        <img src={company.bannerUrl} alt="" className="w-full h-full object-cover" />
                    </div>
                )}

                {/* Company Info */}
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center overflow-hidden border">
                            {company.logoUrl ? (
                                <img src={company.logoUrl} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <Building2 className="h-8 w-8 text-muted-foreground" />
                            )}
                        </div>
                        <div className="flex-1">
                            <h1 className="text-2xl font-bold">{company.name}</h1>
                            {company.industry && (
                                <p className="text-muted-foreground mt-1">{company.industry}</p>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    {company.description && (
                        <div className="mt-6">
                            <h3 className="text-sm font-semibold text-muted-foreground mb-2">Mô tả</h3>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{company.description}</p>
                        </div>
                    )}

                    {/* Info Grid */}
                    <div className="mt-6 grid md:grid-cols-2 gap-4">
                        {company.address && (
                            <div className="flex items-center gap-3 text-sm">
                                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span>{company.address}</span>
                            </div>
                        )}
                        {company.website && (
                            <div className="flex items-center gap-3 text-sm">
                                <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                                <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                    {company.website}
                                    <ExternalLink className="h-3 w-3" />
                                </a>
                            </div>
                        )}
                        {company.companySize && (
                            <div className="flex items-center gap-3 text-sm">
                                <Users className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span>{company.companySize}</span>
                            </div>
                        )}
                        {company.email && (
                            <div className="flex items-center gap-3 text-sm">
                                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span>{company.email}</span>
                            </div>
                        )}
                        {company.phone && (
                            <div className="flex items-center gap-3 text-sm">
                                <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span>{company.phone}</span>
                            </div>
                        )}
                        {formatDate(company.createdAt) && (
                            <div className="flex items-center gap-3 text-sm">
                                <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span>Ngày tạo: {formatDate(company.createdAt)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Documents */}
            {company.documents && company.documents.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        Tài liệu xác thực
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
                    onClick={() => handleVerify(true)}
                    disabled={processing}
                    className="flex-1 py-3 rounded-lg bg-green-500 text-white font-medium hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                    {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5" />}
                    Phê duyệt công ty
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
                        <h3 className="text-lg font-semibold mb-4">Từ chối công ty</h3>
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
                                onClick={() => handleVerify(false, rejectReason)}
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
