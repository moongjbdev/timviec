'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
    Building2,
    Globe,
    MapPin,
    Users,
    FileText,
    Loader2,
    Camera,
    CheckCircle,
    Clock,
    XCircle,
    UserPlus,
    Plus,
    Search,
    Mail,
    Phone,
    ExternalLink,
    Crown,
    Shield,
    Upload,
    Trash2,
    Download,
    X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';

// Types
interface Company {
    id: string;
    name: string;
    slug?: string;
    logoUrl?: string;
    coverImageUrl?: string;
    website?: string;
    industry?: string;
    companySize?: string;
    description?: string;
    address?: string;
    email?: string;
    phone?: string;
    status: 'PENDING' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
    verified?: boolean;
    taxCode?: string;
    rejectionReason?: string;
    documents?: CompanyDocument[];
    hasPendingUpdateRequest?: boolean;
    latestUpdateRequest?: {
        status: 'PENDING' | 'APPROVED' | 'REJECTED';
        adminNote?: string;
    };
}

interface CompanyDocument {
    id: string;
    documentType: 'BUSINESS_LICENSE' | 'TAX_CODE' | 'INCORPORATION_CERTIFICATE' | 'OTHER';
    originalName: string;
    filePath?: string;
    fileSize?: number;
    contentType?: string;
    downloadUrl?: string;
    createdAt?: string;
}

interface JoinRequest {
    id: string;
    companyId: string;
    companyName: string;
    message?: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    requestedAt: string;
    rejectionReason?: string;
}

interface RecruiterProfile {
    userId: string;
    companyId?: string;
    companyName?: string;
    isCompanyOwner?: boolean;
}

// Schema for creating company
const createCompanySchema = z.object({
    name: z.string().min(2, 'Tên công ty tối thiểu 2 ký tự'),
    description: z.string().min(50, 'Mô tả tối thiểu 50 ký tự'),
    website: z.string().url('URL không hợp lệ').optional().or(z.literal('')),
    address: z.string().min(2, 'Vui lòng nhập địa chỉ'),
    industry: z.string().optional(),
    companySize: z.string().optional(),
    email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
    phone: z.string().optional(),
    taxCode: z.string().optional(),
});

type CreateCompanyFormData = z.infer<typeof createCompanySchema>;

// Employee size options
const employeeSizes = [
    { value: '1-10', label: '1-10 nhân viên' },
    { value: '11-50', label: '11-50 nhân viên' },
    { value: '51-200', label: '51-200 nhân viên' },
    { value: '201-500', label: '201-500 nhân viên' },
    { value: '501-1000', label: '501-1000 nhân viên' },
    { value: '1000+', label: 'Trên 1000 nhân viên' },
];

// Status Badge Component
function StatusBadge({ status, verified }: { status: string; verified?: boolean }) {
    if (verified) {
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-600 border border-green-500/20">
                <CheckCircle className="h-3.5 w-3.5" />
                Đã xác thực
            </span>
        );
    }

    const config = {
        PENDING: { label: 'Chờ duyệt', className: 'bg-amber-500/10 text-amber-600 border-amber-500/20', icon: Clock },
        ACTIVE: { label: 'Hoạt động', className: 'bg-green-500/10 text-green-600 border-green-500/20', icon: CheckCircle },
        REJECTED: { label: 'Bị từ chối', className: 'bg-red-500/10 text-red-600 border-red-500/20', icon: XCircle },
        SUSPENDED: { label: 'Tạm dừng', className: 'bg-gray-500/10 text-gray-600 border-gray-500/20', icon: XCircle },
    }[status] || { label: status, className: 'bg-gray-500/10 text-gray-600', icon: Clock };

    const Icon = config.icon;
    return (
        <span className={cn('inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border', config.className)}>
            <Icon className="h-3.5 w-3.5" />
            {config.label}
        </span>
    );
}

export default function EmployerCompanyPage() {
    const [loading, setLoading] = useState(true);
    const [company, setCompany] = useState<Company | null>(null);
    const [isOwner, setIsOwner] = useState(false);
    const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
    const [activeTab, setActiveTab] = useState<'info' | 'create' | 'join'>('info');
    const [searchCompany, setSearchCompany] = useState('');
    const [searchResults, setSearchResults] = useState<Company[]>([]);
    const [searching, setSearching] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [uploadingDoc, setUploadingDoc] = useState(false);
    const [selectedDocType, setSelectedDocType] = useState<'BUSINESS_LICENSE' | 'TAX_CODE' | 'INCORPORATION_CERTIFICATE' | 'OTHER'>('BUSINESS_LICENSE');
    const [savingDocs, setSavingDocs] = useState(false);
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const [uploadingBanner, setUploadingBanner] = useState(false);

    // Join Request Modal State
    const [joinModalOpen, setJoinModalOpen] = useState(false);
    const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
    const [joinMessage, setJoinMessage] = useState('');
    const [submittingJoin, setSubmittingJoin] = useState(false);

    // Alert visibility state
    const [showRegistrationRejectedAlert, setShowRegistrationRejectedAlert] = useState(true);
    const [showUpdateRejectedAlert, setShowUpdateRejectedAlert] = useState(true);

    // Pending document changes (batch mode)
    interface PendingDocChange {
        action: 'ADD' | 'DELETE' | 'KEEP';
        documentType?: 'BUSINESS_LICENSE' | 'TAX_CODE' | 'INCORPORATION_CERTIFICATE' | 'OTHER';
        tempFilePath?: string;
        originalName?: string;
        fileSize?: number;
        contentType?: string;
        existingDocumentId?: string;
    }
    interface PendingNewDoc {
        tempId: string;
        documentType: 'BUSINESS_LICENSE' | 'TAX_CODE' | 'INCORPORATION_CERTIFICATE' | 'OTHER';
        filePath: string;
        originalName: string;
        fileSize: number;
    }
    const [pendingDocChanges, setPendingDocChanges] = useState<PendingDocChange[]>([]);
    const [pendingNewDocs, setPendingNewDocs] = useState<PendingNewDoc[]>([]);
    const [deletedDocIds, setDeletedDocIds] = useState<Set<string>>(new Set());

    // Edit mode for company info
    const [isEditMode, setIsEditMode] = useState(false);
    interface InfoChanges {
        name?: string;
        description?: string;
        address?: string;
        website?: string;
        industry?: string;
        companySize?: string;
        email?: string;
        phone?: string;
    }
    const [pendingInfoChanges, setPendingInfoChanges] = useState<InfoChanges>({});
    const [editFormData, setEditFormData] = useState<InfoChanges>({});

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<CreateCompanyFormData>({
        resolver: zodResolver(createCompanySchema),
    });

    // Fetch recruiter's company info
    useEffect(() => {
        const fetchData = async () => {
            try {
                // First get recruiter profile to check company membership
                const profileRes = await apiClient.get('/recruiters/me');
                const profile: RecruiterProfile = profileRes.data.data;

                if (profile.companyId) {
                    // Recruiter has a company - fetch company details
                    const companyRes = await apiClient.get('/companies/my');
                    setCompany(companyRes.data.data);
                    setIsOwner(profile.isCompanyOwner || false);
                    setActiveTab('info');
                } else {
                    // No company - fetch pending join requests
                    try {
                        const requestsRes = await apiClient.get('/companies/my-join-requests');
                        setJoinRequests(requestsRes.data.data || []);
                    } catch {
                        // Ignore if no requests
                    }
                    setActiveTab('create');
                }
            } catch (err: unknown) {
                const error = err as { response?: { status?: number; data?: { message?: string } } };
                if (error.response?.status === 400 && error.response?.data?.message?.includes("don't belong to any company")) {
                    // Expected - recruiter has no company
                    try {
                        const requestsRes = await apiClient.get('/companies/my-join-requests');
                        setJoinRequests(requestsRes.data.data || []);
                    } catch {
                        // Ignore
                    }
                    setActiveTab('create');
                } else {
                    setError('Không thể tải thông tin');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Search companies for joining
    const handleSearchCompanies = async () => {
        if (!searchCompany.trim()) return;
        setSearching(true);
        try {
            const response = await apiClient.get(`/companies?keyword=${encodeURIComponent(searchCompany)}`);
            setSearchResults(response.data.data?.content || response.data.data || []);
        } catch {
            setSearchResults([]);
        } finally {
            setSearching(false);
        }
    };

    // Open join request modal
    const handleOpenJoinModal = (companyId: string) => {
        setSelectedCompanyId(companyId);
        setJoinMessage('');
        setJoinModalOpen(true);
    };

    // Submit join request
    const handleSubmitJoinRequest = async () => {
        if (!selectedCompanyId) return;

        setSubmittingJoin(true);
        try {
            await apiClient.post(`/companies/${selectedCompanyId}/join-requests`, {
                message: joinMessage.trim() || 'Tôi muốn tham gia công ty.'
            });
            setSuccess('Đã gửi yêu cầu tham gia thành công!');

            // Refresh join requests
            const requestsRes = await apiClient.get('/companies/my-join-requests');
            setJoinRequests(requestsRes.data.data || []);
            setSearchResults([]);
            setSearchCompany('');
            setJoinModalOpen(false);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể gửi yêu cầu');
        } finally {
            setSubmittingJoin(false);
        }
    };

    // Cancel join request
    const handleCancelRequest = async (requestId: string, companyId: string) => {
        try {
            await apiClient.delete(`/companies/${companyId}/join-requests/${requestId}`);
            setJoinRequests(prev => prev.filter(r => r.id !== requestId));
            setSuccess('Đã hủy yêu cầu');
        } catch {
            setError('Không thể hủy yêu cầu');
        }
    };

    // Create new company
    const onSubmitCreate = async (data: CreateCompanyFormData) => {
        setSaving(true);
        setError(null);
        try {
            const response = await apiClient.post('/companies', data);
            setCompany(response.data.data);
            setIsOwner(true);
            setActiveTab('info');
            setSuccess('Đã tạo công ty thành công! Vui lòng chờ Admin xác nhận.');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể tạo công ty');
        } finally {
            setSaving(false);
        }
    };

    // Document type labels
    const documentTypeLabels = {
        BUSINESS_LICENSE: 'Giấy phép kinh doanh',
        TAX_CODE: 'Mã số thuế',
        INCORPORATION_CERTIFICATE: 'Giấy chứng nhận thành lập',
        OTHER: 'Khác',
    };

    // Upload document to private bucket (batch mode - only upload, no submit yet)
    const handleUploadDocument = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !company) return;

        // Validate PDF
        if (!file.name.toLowerCase().endsWith('.pdf')) {
            setError('Chỉ chấp nhận file PDF');
            return;
        }
        if (file.size > 50 * 1024 * 1024) {
            setError('File không được vượt quá 50MB');
            return;
        }

        setUploadingDoc(true);
        setError(null);
        try {
            // Upload file to private bucket
            const formData = new FormData();
            formData.append('file', file);

            const uploadRes = await apiClient.post('/files/upload/private', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
                params: { folder: `company-docs/${company.id}` }
            });
            const { path: filePath } = uploadRes.data.data;

            // Add to pending changes (not submitted yet)
            const newDoc: PendingNewDoc = {
                tempId: `temp-${Date.now()}`,
                documentType: selectedDocType,
                filePath,
                originalName: file.name,
                fileSize: file.size
            };
            setPendingNewDocs(prev => [...prev, newDoc]);
            setPendingDocChanges(prev => [...prev, {
                action: 'ADD',
                documentType: selectedDocType,
                tempFilePath: filePath,
                originalName: file.name,
                fileSize: file.size,
                contentType: 'application/pdf'
            }]);
            setSuccess('Đã tải lên file. Nhấn "Lưu thay đổi" để hoàn tất.');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể tải lên tài liệu');
        } finally {
            setUploadingDoc(false);
            event.target.value = ''; // Reset input
        }
    };

    // Mark document for deletion (batch mode - only mark, no submit yet)
    const handleDeleteDocument = (documentId: string) => {
        if (!company) return;

        // Add to deleted set
        setDeletedDocIds(prev => new Set([...prev, documentId]));
        setPendingDocChanges(prev => [...prev, {
            action: 'DELETE',
            existingDocumentId: documentId
        }]);
        setSuccess('Đã đánh dấu xóa. Nhấn "Lưu thay đổi" để hoàn tất.');
    };

    // Undo pending delete
    const handleUndoDelete = (documentId: string) => {
        setDeletedDocIds(prev => {
            const next = new Set(prev);
            next.delete(documentId);
            return next;
        });
        setPendingDocChanges(prev => prev.filter(c => c.existingDocumentId !== documentId));
    };

    // Remove pending new doc
    const handleRemovePendingDoc = (tempId: string) => {
        const doc = pendingNewDocs.find(d => d.tempId === tempId);
        if (!doc) return;
        setPendingNewDocs(prev => prev.filter(d => d.tempId !== tempId));
        setPendingDocChanges(prev => prev.filter(c => c.tempFilePath !== doc.filePath));
    };

    // Submit all pending changes (info + documents) at once
    const handleSubmitAllChanges = async () => {
        if (!company) return;

        const hasInfoChanges = Object.keys(pendingInfoChanges).length > 0;
        const hasDocChanges = pendingDocChanges.length > 0;

        if (!hasInfoChanges && !hasDocChanges) return;

        setSavingDocs(true);
        setError(null);
        try {
            const updateRes = await apiClient.post(`/companies/${company.id}/update-requests`, {
                infoChanges: hasInfoChanges ? pendingInfoChanges : undefined,
                documentChanges: hasDocChanges ? pendingDocChanges : undefined
            });

            // Update local state with new company data
            if (updateRes.data.data) {
                setCompany(updateRes.data.data);
            }
            // Clear all pending states
            setPendingDocChanges([]);
            setPendingNewDocs([]);
            setDeletedDocIds(new Set());
            setPendingInfoChanges({});
            setEditFormData({});
            setIsEditMode(false);
            setSuccess('Đã lưu tất cả thay đổi!');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể lưu thay đổi');
        } finally {
            setSavingDocs(false);
        }
    };

    // Cancel all pending changes (info + documents)
    const handleCancelAllChanges = () => {
        setPendingDocChanges([]);
        setPendingNewDocs([]);
        setDeletedDocIds(new Set());
        setPendingInfoChanges({});
        setEditFormData({});
        setIsEditMode(false);
        setSuccess(null);
    };

    // Enter edit mode
    const handleEnterEditMode = () => {
        if (!company) return;
        setEditFormData({
            name: company.name,
            description: company.description || '',
            address: company.address || '',
            website: company.website || '',
            industry: company.industry || '',
            companySize: company.companySize || '',
            email: company.email || '',
            phone: company.phone || ''
        });
        setIsEditMode(true);
    };

    // Update edit form field and track changes
    const handleEditFieldChange = (field: keyof InfoChanges, value: string) => {
        setEditFormData(prev => ({ ...prev, [field]: value }));

        // Track only changed fields
        const originalValue = company?.[field as keyof Company] || '';
        if (value !== originalValue) {
            setPendingInfoChanges(prev => ({ ...prev, [field]: value }));
        } else {
            // Remove from pending if reverted to original
            setPendingInfoChanges(prev => {
                const next = { ...prev };
                delete next[field];
                return next;
            });
        }
    };

    // Upload logo (không cần admin duyệt)
    const handleUploadLogo = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !company) return;

        // Validate image
        if (!file.type.startsWith('image/')) {
            setError('Chỉ chấp nhận file hình ảnh');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError('File không được vượt quá 5MB');
            return;
        }

        setUploadingLogo(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('logo', file);

            const response = await apiClient.put(`/companies/${company.id}/logo`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.data) {
                setCompany(response.data.data);
            }
            setSuccess('Đã cập nhật logo thành công!');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể cập nhật logo');
        } finally {
            setUploadingLogo(false);
            event.target.value = '';
        }
    };

    // Upload banner (không cần admin duyệt)
    const handleUploadBanner = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !company) return;

        // Validate image
        if (!file.type.startsWith('image/')) {
            setError('Chỉ chấp nhận file hình ảnh');
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            setError('File không được vượt quá 10MB');
            return;
        }

        setUploadingBanner(true);
        setError(null);
        try {
            const formData = new FormData();
            formData.append('banner', file);

            const response = await apiClient.put(`/companies/${company.id}/banner`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            if (response.data.data) {
                setCompany(response.data.data);
            }
            setSuccess('Đã cập nhật banner thành công!');
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể cập nhật banner');
        } finally {
            setUploadingBanner(false);
            event.target.value = '';
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    // ========== CASE 1: Recruiter HAS a company ==========
    if (company) {
        return (
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <Building2 className="h-6 w-6 text-primary" />
                            Công ty của tôi
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            {isOwner ? 'Bạn là chủ sở hữu công ty này' : 'Bạn là thành viên của công ty này'}
                        </p>
                    </div>
                    <div className="flex items-center gap-2">
                        {isOwner && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-600 border border-purple-500/20">
                                <Crown className="h-3.5 w-3.5" />
                                Owner
                            </span>
                        )}
                        {!isOwner && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-600 border border-blue-500/20">
                                <Shield className="h-3.5 w-3.5" />
                                Member
                            </span>
                        )}
                    </div>
                </div>

                {/* Company Status Banner */}
                {company.status === 'PENDING' && (
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
                        <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
                        <div>
                            <p className="font-medium text-amber-700 dark:text-amber-400">Đang chờ xác thực</p>
                            <p className="text-sm text-muted-foreground">Công ty của bạn đang được Admin xem xét. Bạn có thể đăng tin tuyển dụng sau khi được duyệt.</p>
                        </div>
                    </div>
                )}

                {company.status === 'REJECTED' && showRegistrationRejectedAlert && (
                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 relative">
                        <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                        <div>
                            <p className="font-medium text-red-700 dark:text-red-400">Đăng ký công ty bị từ chối</p>
                            <p className="text-sm text-muted-foreground">{company.rejectionReason || 'Vui lòng liên hệ Admin để biết thêm chi tiết.'}</p>
                        </div>
                        <button
                            onClick={() => setShowRegistrationRejectedAlert(false)}
                            className="absolute top-2 right-2 p-1 rounded-full hover:bg-red-500/20 text-red-500 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {/* Company Update Request Status */}
                {company.latestUpdateRequest && company.latestUpdateRequest.status === 'REJECTED' && showUpdateRejectedAlert && (
                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 relative">
                        <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                        <div>
                            <p className="font-medium text-red-700 dark:text-red-400">Yêu cầu cập nhật thông tin bị từ chối</p>
                            <p className="text-sm text-muted-foreground">
                                {company.latestUpdateRequest.adminNote || 'Vui lòng liên hệ Admin để biết thêm chi tiết.'}
                            </p>
                        </div>
                        <button
                            onClick={() => setShowUpdateRejectedAlert(false)}
                            className="absolute top-2 right-2 p-1 rounded-full hover:bg-red-500/20 text-red-500 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {company.latestUpdateRequest && company.latestUpdateRequest.status === 'PENDING' && (
                    <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-start gap-3">
                        <Clock className="h-5 w-5 text-blue-500 mt-0.5" />
                        <div>
                            <p className="font-medium text-blue-700 dark:text-blue-400">Đang có yêu cầu cập nhật chờ duyệt</p>
                            <p className="text-sm text-muted-foreground">Admin đang xem xét yêu cầu cập nhật thông tin của bạn.</p>
                        </div>
                    </div>
                )}

                {/* Company Card */}
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    {/* Cover Image */}
                    <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5 relative group">
                        {company.coverImageUrl && (
                            <img src={company.coverImageUrl} alt="" className="w-full h-full object-cover" />
                        )}
                        {/* Upload Banner Overlay */}
                        {isOwner && (company.status === 'PENDING' || company.status === 'ACTIVE') && (
                            <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                {uploadingBanner ? (
                                    <Loader2 className="h-6 w-6 text-white animate-spin" />
                                ) : (
                                    <div className="flex flex-col items-center text-white">
                                        <Upload className="h-6 w-6" />
                                        <span className="text-xs mt-1">Đổi banner</span>
                                    </div>
                                )}
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleUploadBanner}
                                    disabled={uploadingBanner}
                                    className="hidden"
                                />
                            </label>
                        )}
                    </div>

                    {/* Company Info */}
                    <div className={cn("p-6 relative", !isEditMode && "-mt-12")}>
                        <div className="flex items-end gap-4">
                            {/* Logo with Upload Overlay */}
                            <div className="w-24 h-24 rounded-xl bg-card border-4 border-card flex items-center justify-center shadow-lg overflow-hidden relative group">
                                {company.logoUrl ? (
                                    <img src={company.logoUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <Building2 className="h-10 w-10 text-muted-foreground" />
                                )}
                                {/* Upload Logo Overlay */}
                                {isOwner && (company.status === 'PENDING' || company.status === 'ACTIVE') && (
                                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-xl">
                                        {uploadingLogo ? (
                                            <Loader2 className="h-5 w-5 text-white animate-spin" />
                                        ) : (
                                            <Upload className="h-5 w-5 text-white" />
                                        )}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleUploadLogo}
                                            disabled={uploadingLogo}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>
                            <div className="flex-1 pb-1">
                                <div className="flex items-center gap-3">
                                    {isEditMode ? (
                                        <input
                                            type="text"
                                            value={editFormData.name || ''}
                                            onChange={(e) => handleEditFieldChange('name', e.target.value)}
                                            className="text-xl font-bold bg-muted/50 border border-border rounded-lg px-3 py-1 w-full max-w-sm"
                                            placeholder="Tên công ty"
                                        />
                                    ) : (
                                        <h2 className="text-xl font-bold">{company.name}</h2>
                                    )}
                                    <StatusBadge status={company.status} verified={company.verified} />

                                    {(company.hasPendingUpdateRequest || (company.latestUpdateRequest && company.latestUpdateRequest.status === 'PENDING')) && (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-600 border border-blue-500/20">
                                            <Clock className="h-3.5 w-3.5" />
                                            Đang chờ duyệt thay đổi
                                        </span>
                                    )}
                                </div>
                                {isEditMode ? (
                                    <input
                                        type="text"
                                        value={editFormData.industry || ''}
                                        onChange={(e) => handleEditFieldChange('industry', e.target.value)}
                                        className="text-sm bg-muted/50 border border-border rounded-lg px-3 py-1 mt-1 w-full max-w-sm"
                                        placeholder="Lĩnh vực hoạt động"
                                    />
                                ) : company.industry ? (
                                    <p className="text-muted-foreground text-sm">{company.industry}</p>
                                ) : null}
                            </div>
                            {/* Edit/Cancel Buttons */}
                            {isOwner && (company.status === 'PENDING' || company.status === 'ACTIVE') && (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href="/employer/company/members"
                                        className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-muted transition-colors flex items-center gap-2"
                                        title="Quản lý thành viên"
                                    >
                                        <Users className="h-4 w-4" />
                                        <span className="hidden sm:inline">Thành viên</span>
                                    </Link>

                                    {isEditMode ? (
                                        <button
                                            onClick={handleCancelAllChanges}
                                            className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-muted transition-colors flex items-center gap-2"
                                        >
                                            <XCircle className="h-4 w-4" />
                                            Hủy
                                        </button>
                                    ) : (company.hasPendingUpdateRequest || (company.latestUpdateRequest && company.latestUpdateRequest.status === 'PENDING')) ? (
                                        <button
                                            disabled
                                            className="px-3 py-1.5 text-sm rounded-lg border border-border bg-muted/50 text-muted-foreground cursor-not-allowed flex items-center gap-2 opacity-60"
                                            title="Đang có yêu cầu thay đổi chờ duyệt"
                                        >
                                            <Clock className="h-4 w-4" />
                                            Chờ duyệt thay đổi
                                        </button>
                                    ) : (
                                        <button
                                            onClick={handleEnterEditMode}
                                            className="px-3 py-1.5 text-sm rounded-lg border border-border hover:bg-muted transition-colors flex items-center gap-2"
                                        >
                                            <FileText className="h-4 w-4" />
                                            Chỉnh sửa
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Details Grid - Edit Mode */}
                        {isEditMode ? (
                            <div className="mt-6 grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Địa chỉ</label>
                                    <input
                                        type="text"
                                        value={editFormData.address || ''}
                                        onChange={(e) => handleEditFieldChange('address', e.target.value)}
                                        className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm"
                                        placeholder="Địa chỉ công ty"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Quy mô</label>
                                    <select
                                        value={editFormData.companySize || ''}
                                        onChange={(e) => handleEditFieldChange('companySize', e.target.value)}
                                        className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm"
                                    >
                                        <option value="">Chọn quy mô</option>
                                        <option value="1-10">1-10 nhân viên</option>
                                        <option value="11-50">11-50 nhân viên</option>
                                        <option value="51-200">51-200 nhân viên</option>
                                        <option value="201-500">201-500 nhân viên</option>
                                        <option value="501-1000">501-1000 nhân viên</option>
                                        <option value="1000+">Trên 1000 nhân viên</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Website</label>
                                    <input
                                        type="url"
                                        value={editFormData.website || ''}
                                        onChange={(e) => handleEditFieldChange('website', e.target.value)}
                                        className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm"
                                        placeholder="https://example.com"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Email</label>
                                    <input
                                        type="email"
                                        value={editFormData.email || ''}
                                        onChange={(e) => handleEditFieldChange('email', e.target.value)}
                                        className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm"
                                        placeholder="contact@company.com"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs text-muted-foreground mb-1 block">Điện thoại</label>
                                    <input
                                        type="tel"
                                        value={editFormData.phone || ''}
                                        onChange={(e) => handleEditFieldChange('phone', e.target.value)}
                                        className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm"
                                        placeholder="0123 456 789"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="mt-6 grid sm:grid-cols-2 gap-4">
                                {company.address && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        <span>{company.address}</span>
                                    </div>
                                )}
                                {company.companySize && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Users className="h-4 w-4 text-muted-foreground" />
                                        <span>{company.companySize} nhân viên</span>
                                    </div>
                                )}
                                {company.website && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Globe className="h-4 w-4 text-muted-foreground" />
                                        <a href={company.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                                            {company.website.replace(/^https?:\/\//, '')}
                                            <ExternalLink className="h-3 w-3" />
                                        </a>
                                    </div>
                                )}
                                {company.email && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span>{company.email}</span>
                                    </div>
                                )}
                                {company.phone && (
                                    <div className="flex items-center gap-2 text-sm">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span>{company.phone}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Description */}
                        {isEditMode ? (
                            <div className="mt-6">
                                <label className="text-xs text-muted-foreground mb-1 block">Giới thiệu công ty</label>
                                <textarea
                                    value={editFormData.description || ''}
                                    onChange={(e) => handleEditFieldChange('description', e.target.value)}
                                    className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2 text-sm min-h-[120px] resize-y"
                                    placeholder="Mô tả về công ty của bạn..."
                                />
                            </div>
                        ) : company.description ? (
                            <div className="mt-6">
                                <h3 className="font-medium mb-2">Giới thiệu</h3>
                                <p className="text-sm text-muted-foreground whitespace-pre-line">{company.description}</p>
                            </div>
                        ) : null}

                        {/* Documents Section - Only for owners */}
                        {isOwner && (
                            <div className="mt-6 pt-6 border-t border-border">
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="font-medium flex items-center gap-2">
                                        <FileText className="h-4 w-4" />
                                        Tài liệu công ty
                                        {pendingDocChanges.length > 0 && (
                                            <span className="text-xs bg-amber-500/10 text-amber-600 px-2 py-0.5 rounded-full">
                                                {pendingDocChanges.length} thay đổi
                                            </span>
                                        )}
                                    </h3>

                                    {/* Alert for pending request */}
                                    {(company.hasPendingUpdateRequest || (company.latestUpdateRequest && company.latestUpdateRequest.status === 'PENDING')) && (
                                        <div className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 text-blue-600 rounded-lg text-sm border border-blue-500/20">
                                            <Clock className="h-4 w-4" />
                                            <span>Đang có yêu cầu cập nhật chờ duyệt. Bạn không thể thay đổi tài liệu lúc này.</span>
                                        </div>
                                    )}

                                    {!(company.hasPendingUpdateRequest || (company.latestUpdateRequest && company.latestUpdateRequest.status === 'PENDING')) && (company.status === 'PENDING' || company.status === 'ACTIVE') && (
                                        <div className="flex items-center gap-2">
                                            <select
                                                value={selectedDocType}
                                                onChange={(e) => setSelectedDocType(e.target.value as typeof selectedDocType)}
                                                className="text-sm border rounded-lg px-2 py-1.5 bg-background"
                                            >
                                                {Object.entries(documentTypeLabels).map(([key, label]) => (
                                                    <option key={key} value={key}>{label}</option>
                                                ))}
                                            </select>
                                            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm cursor-pointer hover:bg-primary/90 transition-colors">
                                                {uploadingDoc ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Upload className="h-4 w-4" />
                                                )}
                                                <span>{uploadingDoc ? 'Đang tải...' : 'Tải lên PDF'}</span>
                                                <input
                                                    type="file"
                                                    accept=".pdf"
                                                    onChange={handleUploadDocument}
                                                    disabled={uploadingDoc}
                                                    className="hidden"
                                                />
                                            </label>
                                        </div>
                                    )}
                                </div>

                                {/* Pending New Documents */}
                                {pendingNewDocs.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-xs text-amber-600 mb-2 font-medium">📄 File mới (chưa lưu):</p>
                                        <div className="space-y-2">
                                            {pendingNewDocs.map((doc) => (
                                                <div key={doc.tempId} className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <FileText className="h-5 w-5 text-green-600" />
                                                        <div>
                                                            <p className="text-sm font-medium text-green-700">{doc.originalName}</p>
                                                            <p className="text-xs text-green-600">
                                                                {documentTypeLabels[doc.documentType]} • {(doc.fileSize / 1024 / 1024).toFixed(2)} MB • Mới
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemovePendingDoc(doc.tempId)}
                                                        className="p-1.5 hover:bg-red-500/10 rounded-lg transition-colors"
                                                        title="Hủy thêm"
                                                    >
                                                        <XCircle className="h-4 w-4 text-red-500" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Existing Documents List */}
                                {company.documents && company.documents.length > 0 ? (
                                    <div className="space-y-2">
                                        {company.documents.map((doc) => {
                                            const isMarkedForDelete = deletedDocIds.has(doc.id);
                                            return (
                                                <div
                                                    key={doc.id}
                                                    className={cn(
                                                        "flex items-center justify-between p-3 rounded-lg",
                                                        isMarkedForDelete
                                                            ? "bg-red-500/10 border border-red-500/20 opacity-60"
                                                            : "bg-muted/50"
                                                    )}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <FileText className={cn("h-5 w-5", isMarkedForDelete ? "text-red-500" : "text-muted-foreground")} />
                                                        <div>
                                                            <p className={cn("text-sm font-medium", isMarkedForDelete && "line-through text-red-600")}>
                                                                {doc.originalName}
                                                            </p>
                                                            <p className="text-xs text-muted-foreground">
                                                                {documentTypeLabels[doc.documentType]}
                                                                {doc.fileSize && ` • ${(doc.fileSize / 1024 / 1024).toFixed(2)} MB`}
                                                                {isMarkedForDelete && <span className="text-red-500 ml-2">• Sẽ bị xóa</span>}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {!isMarkedForDelete && doc.downloadUrl && (
                                                            <a
                                                                href={doc.downloadUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-1.5 hover:bg-background rounded-lg transition-colors"
                                                                title="Tải xuống"
                                                            >
                                                                <Download className="h-4 w-4 text-muted-foreground" />
                                                            </a>
                                                        )}
                                                        {!(company.hasPendingUpdateRequest || (company.latestUpdateRequest && company.latestUpdateRequest.status === 'PENDING')) && (company.status === 'PENDING' || company.status === 'ACTIVE') && (
                                                            isMarkedForDelete ? (
                                                                <button
                                                                    onClick={() => handleUndoDelete(doc.id)}
                                                                    className="px-2 py-1 text-xs bg-blue-500/10 text-blue-600 rounded hover:bg-blue-500/20 transition-colors"
                                                                >
                                                                    Hoàn tác
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleDeleteDocument(doc.id)}
                                                                    className="p-1.5 hover:bg-destructive/10 rounded-lg transition-colors"
                                                                    title="Xóa"
                                                                >
                                                                    <Trash2 className="h-4 w-4 text-destructive" />
                                                                </button>
                                                            )
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : pendingNewDocs.length === 0 ? (
                                    <p className="text-sm text-muted-foreground text-center py-4">
                                        Chưa có tài liệu nào. Hãy tải lên giấy tờ công ty để hoàn thiện hồ sơ.
                                    </p>
                                ) : null}

                                {/* Action Buttons - Show when there are pending changes */}
                                {(pendingDocChanges.length > 0 || Object.keys(pendingInfoChanges).length > 0) && (
                                    <div className="mt-4 flex items-center justify-end gap-3 pt-4 border-t border-border">
                                        <button
                                            onClick={handleCancelAllChanges}
                                            disabled={savingDocs}
                                            className="px-4 py-2 text-sm rounded-lg border border-border hover:bg-muted transition-colors"
                                        >
                                            Hủy bỏ
                                        </button>
                                        <button
                                            onClick={handleSubmitAllChanges}
                                            disabled={savingDocs}
                                            className="px-4 py-2 text-sm rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center gap-2"
                                        >
                                            {savingDocs ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                    Đang lưu...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-4 w-4" />
                                                    Lưu thay đổi ({pendingDocChanges.length + Object.keys(pendingInfoChanges).length})
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Owner Actions */}
                        {isOwner && company.status === 'ACTIVE' && (
                            <div className="mt-6 pt-6 border-t border-border">
                                <div className="flex flex-wrap gap-3">
                                    <Link
                                        href={`/employer/company/members`}
                                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors text-sm"
                                    >
                                        <Users className="h-4 w-4" />
                                        Quản lý thành viên
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // ========== CASE 2: Recruiter has NO company ==========
    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Building2 className="h-6 w-6 text-primary" />
                    Công ty
                </h1>
                <p className="text-muted-foreground mt-1">
                    Tạo công ty mới hoặc tham gia công ty đã có sẵn để bắt đầu tuyển dụng
                </p>
            </div>

            {/* Success/Error Messages */}
            {success && (
                <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20 text-green-700 dark:text-green-400 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    {success}
                </div>
            )}
            {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error}
                </div>
            )}

            {/* Pending Join Requests */}
            {joinRequests.length > 0 && (
                <div className="bg-card rounded-xl border border-border p-6">
                    <h2 className="font-semibold flex items-center gap-2 mb-4">
                        <Clock className="h-5 w-5 text-amber-500" />
                        Yêu cầu đang chờ xử lý
                    </h2>
                    <div className="space-y-3">
                        {joinRequests.map((req) => (
                            <div key={req.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <div>
                                    <p className="font-medium">{req.companyName}</p>
                                    <p className="text-xs text-muted-foreground">
                                        Gửi lúc: {new Date(req.requestedAt).toLocaleDateString('vi-VN')}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    {req.status === 'PENDING' && (
                                        <>
                                            <span className="text-xs text-amber-600 bg-amber-500/10 px-2 py-1 rounded">Đang chờ</span>
                                            <button
                                                onClick={() => handleCancelRequest(req.id, req.companyId)}
                                                className="text-xs text-red-600 hover:underline"
                                            >
                                                Hủy
                                            </button>
                                        </>
                                    )}
                                    {req.status === 'REJECTED' && (
                                        <span className="text-xs text-red-600 bg-red-500/10 px-2 py-1 rounded">
                                            Bị từ chối {req.rejectionReason && `- ${req.rejectionReason}`}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tabs */}
            <div className="flex border-b border-border">
                <button
                    onClick={() => setActiveTab('create')}
                    className={cn(
                        'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
                        activeTab === 'create'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                >
                    <Plus className="h-4 w-4 inline mr-2" />
                    Tạo công ty mới
                </button>
                <button
                    onClick={() => setActiveTab('join')}
                    className={cn(
                        'px-4 py-2.5 text-sm font-medium border-b-2 transition-colors',
                        activeTab === 'join'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                >
                    <UserPlus className="h-4 w-4 inline mr-2" />
                    Tham gia công ty
                </button>
            </div>

            {/* Tab Content: Create Company */}
            {activeTab === 'create' && (
                <form onSubmit={handleSubmit(onSubmitCreate)} className="space-y-6">
                    <div className="bg-card rounded-xl border border-border p-6 space-y-5">
                        <h2 className="font-semibold flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            Thông tin công ty
                        </h2>

                        {/* Name */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Tên công ty *</label>
                            <input
                                type="text"
                                placeholder="VD: Công ty TNHH ABC"
                                className={cn(
                                    'w-full h-11 px-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring',
                                    errors.name ? 'border-destructive' : 'border-input'
                                )}
                                {...register('name')}
                            />
                            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                        </div>

                        {/* Industry & Size */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Ngành nghề</label>
                                <input
                                    type="text"
                                    placeholder="VD: Công nghệ thông tin"
                                    className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    {...register('industry')}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Users className="h-4 w-4" /> Quy mô
                                </label>
                                <select
                                    className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                                    {...register('companySize')}
                                >
                                    <option value="">Chọn quy mô</option>
                                    {employeeSizes.map((size) => (
                                        <option key={size.value} value={size.value}>{size.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium flex items-center gap-2">
                                <MapPin className="h-4 w-4" /> Địa chỉ *
                            </label>
                            <input
                                type="text"
                                placeholder="VD: 123 Nguyễn Huệ, Quận 1, TP.HCM"
                                className={cn(
                                    'w-full h-11 px-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring',
                                    errors.address ? 'border-destructive' : 'border-input'
                                )}
                                {...register('address')}
                            />
                            {errors.address && <p className="text-sm text-destructive">{errors.address.message}</p>}
                        </div>

                        {/* Contact Info */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Mail className="h-4 w-4" /> Email công ty
                                </label>
                                <input
                                    type="email"
                                    placeholder="contact@company.com"
                                    className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    {...register('email')}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Phone className="h-4 w-4" /> Số điện thoại
                                </label>
                                <input
                                    type="tel"
                                    placeholder="0901234567"
                                    className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    {...register('phone')}
                                />
                            </div>
                        </div>

                        {/* Website & Tax Code */}
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium flex items-center gap-2">
                                    <Globe className="h-4 w-4" /> Website
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://example.com"
                                    className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    {...register('website')}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Mã số thuế</label>
                                <input
                                    type="text"
                                    placeholder="VD: 0123456789"
                                    className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                    {...register('taxCode')}
                                />
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Giới thiệu công ty *</label>
                            <textarea
                                rows={5}
                                placeholder="Mô tả về công ty, lịch sử, văn hóa doanh nghiệp..."
                                className={cn(
                                    'w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none',
                                    errors.description ? 'border-destructive' : 'border-input'
                                )}
                                {...register('description')}
                            />
                            {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Đang tạo...
                                </>
                            ) : (
                                <>
                                    <Plus className="h-4 w-4" />
                                    Tạo công ty
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}

            {/* Tab Content: Join Company */}
            {activeTab === 'join' && (
                <div className="space-y-6">
                    {/* Search */}
                    <div className="bg-card rounded-xl border border-border p-6">
                        <h2 className="font-semibold flex items-center gap-2 mb-4">
                            <Search className="h-5 w-5 text-primary" />
                            Tìm kiếm công ty
                        </h2>
                        <div className="flex gap-3">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Nhập tên công ty..."
                                    value={searchCompany}
                                    onChange={(e) => setSearchCompany(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearchCompanies()}
                                    className="w-full h-11 pl-10 pr-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                />
                            </div>
                            <button
                                onClick={handleSearchCompanies}
                                disabled={searching}
                                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                            >
                                {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Tìm kiếm'}
                            </button>
                        </div>
                    </div>

                    {/* Search Results */}
                    {searchResults.length > 0 && (
                        <div className="bg-card rounded-xl border border-border divide-y divide-border">
                            {searchResults.map((c) => (
                                <div key={c.id} className="p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                                            {c.logoUrl ? (
                                                <img src={c.logoUrl} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <Building2 className="h-6 w-6 text-muted-foreground" />
                                            )}
                                        </div>
                                        <div>
                                            <p className="font-medium">{c.name}</p>
                                            {c.industry && <p className="text-xs text-muted-foreground">{c.industry}</p>}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleOpenJoinModal(c.id)}
                                        className="px-3 py-1.5 text-sm rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors flex items-center gap-1"
                                    >
                                        <UserPlus className="h-4 w-4" />
                                        Gửi yêu cầu
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Info */}
                    <div className="text-center py-8 text-muted-foreground text-sm">
                        <UserPlus className="h-10 w-10 mx-auto mb-3 text-muted-foreground/50" />
                        <p>Tìm kiếm công ty và gửi yêu cầu tham gia.</p>
                        <p>Chủ sở hữu công ty sẽ xem xét và phê duyệt yêu cầu của bạn.</p>
                    </div>
                </div>
            )}

            {/* Simple Join Request Modal */}
            {
                joinModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-background rounded-xl shadow-lg max-w-md w-full p-6 space-y-4 animate-in fade-in zoom-in duration-200">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-semibold">Gửi yêu cầu tham gia</h3>
                                <button
                                    onClick={() => setJoinModalOpen(false)}
                                    className="text-muted-foreground hover:text-foreground"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Lời nhắn (tùy chọn)</label>
                                <textarea
                                    value={joinMessage}
                                    onChange={(e) => setJoinMessage(e.target.value)}
                                    placeholder="Viết vài lời giới thiệu về bản thân..."
                                    rows={4}
                                    className="w-full px-3 py-2 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setJoinModalOpen(false)}
                                    className="px-4 py-2 rounded-lg border border-input hover:bg-muted transition-colors"
                                    disabled={submittingJoin}
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleSubmitJoinRequest}
                                    disabled={submittingJoin}
                                    className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                                >
                                    {submittingJoin ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            Đang gửi...
                                        </>
                                    ) : (
                                        'Gửi yêu cầu'
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
