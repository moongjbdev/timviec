'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Building2, CheckCircle, Clock, ExternalLink, Loader2, X, Check, FileText, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import { adminApi } from '@/lib/api/admin';
import type { AdminCompanyResponse } from '@/types/admin';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';

// Types for Update Request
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

interface UpdateRequest {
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

// Status badge component
function StatusBadge({ verified }: { verified: boolean }) {
    return verified ? (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-500 border border-green-500/20">
            <CheckCircle className="h-3.5 w-3.5" />
            Đã xác thực
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20">
            <Clock className="h-3.5 w-3.5" />
            Chờ duyệt
        </span>
    );
}

type TabType = 'all' | 'pending' | 'update-requests';

export default function AdminCompaniesPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [companies, setCompanies] = useState<AdminCompanyResponse[]>([]);
    const [pendingCompanies, setPendingCompanies] = useState<AdminCompanyResponse[]>([]);
    const [updateRequests, setUpdateRequests] = useState<UpdateRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchName, setSearchName] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [activeTab, setActiveTab] = useState<TabType>((searchParams.get('tab') as TabType) || 'all');
    const [processingId, setProcessingId] = useState<string | null>(null);

    // Counts for tabs
    const [pendingCount, setPendingCount] = useState(0);
    const [updateRequestsCount, setUpdateRequestsCount] = useState(0);

    // Fetch counts on mount
    useEffect(() => {
        const fetchCounts = async () => {
            try {
                // Fetch pending companies count
                const pendingResponse = await apiClient.get('/companies/admin/pending');
                const pendingData = pendingResponse.data.data;
                setPendingCount(Array.isArray(pendingData) ? pendingData.length : 0);
                setPendingCompanies(Array.isArray(pendingData) ? pendingData : []);

                // Fetch update requests count
                const updateResponse = await apiClient.get('/companies/admin/update-requests');
                const updateData = updateResponse.data.data;
                setUpdateRequestsCount(Array.isArray(updateData) ? updateData.length : 0);
                setUpdateRequests(Array.isArray(updateData) ? updateData : []);
            } catch (err) {
                console.error('Failed to fetch counts:', err);
            }
        };

        fetchCounts();
    }, []);

    const fetchCompanies = async (name?: string, pageNum = 0) => {
        setLoading(true);
        setError(null);
        try {
            const response = await adminApi.getCompanies({
                name: name || undefined,
                page: pageNum,
                size: 10,
            });
            setCompanies(response.content);
            setTotalPages(response.totalPages);
            setTotalElements(response.totalElements);
            setPage(response.page);
        } catch (err) {
            setError('Không thể tải danh sách công ty');
            console.error('Failed to fetch companies:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPendingCompanies = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiClient.get('/companies/admin/pending');
            const data = response.data.data;
            setPendingCompanies(Array.isArray(data) ? data : []);
            setPendingCount(Array.isArray(data) ? data.length : 0);
        } catch (err) {
            setError('Không thể tải danh sách công ty chờ duyệt');
            console.error('Failed to fetch pending companies:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchUpdateRequests = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await apiClient.get('/companies/admin/update-requests');
            const data = response.data.data;
            setUpdateRequests(Array.isArray(data) ? data : []);
            setUpdateRequestsCount(Array.isArray(data) ? data.length : 0);
        } catch (err) {
            setError('Không thể tải danh sách yêu cầu cập nhật');
            console.error('Failed to fetch update requests:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'update-requests') {
            fetchUpdateRequests();
        } else if (activeTab === 'pending') {
            fetchPendingCompanies();
        } else {
            fetchCompanies();
        }
    }, [activeTab]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchCompanies(searchName, 0);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 0 && newPage < totalPages) {
            fetchCompanies(searchName, newPage);
        }
    };

    const handleVerify = async (companyId: string, approve: boolean) => {
        setProcessingId(companyId);
        try {
            await apiClient.post(`/companies/admin/${companyId}/verify`, {
                approved: approve,
                adminNote: approve ? 'Đã xác thực bởi Admin' : 'Không đủ điều kiện',
            });
            // Refresh list
            fetchPendingCompanies();
        } catch (err) {
            console.error('Failed to verify company:', err);
            setError('Không thể xử lý yêu cầu');
        } finally {
            setProcessingId(null);
        }
    };

    const handleProcessUpdateRequest = async (requestId: string, approve: boolean) => {
        setProcessingId(requestId);
        try {
            await apiClient.post(`/companies/admin/update-requests/${requestId}/process`, {
                approved: approve,
                adminNote: approve ? 'Đã duyệt bởi Admin' : 'Không được chấp nhận',
            });
            // Refresh list
            fetchUpdateRequests();
        } catch (err) {
            console.error('Failed to process update request:', err);
            setError('Không thể xử lý yêu cầu');
        } finally {
            setProcessingId(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Building2 className="h-6 w-6 text-primary" />
                    Quản lý công ty
                </h1>
                <p className="text-muted-foreground mt-1">
                    Quản lý và xác thực các công ty trong hệ thống
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-border">
                <button
                    onClick={() => setActiveTab('all')}
                    className={cn(
                        'px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px',
                        activeTab === 'all'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                >
                    Tất cả ({totalElements})
                </button>
                <button
                    onClick={() => setActiveTab('pending')}
                    className={cn(
                        'px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px flex items-center gap-1.5',
                        activeTab === 'pending'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                >
                    Chờ duyệt
                    {pendingCount > 0 && (
                        <span className="px-1.5 py-0.5 text-xs rounded-full bg-amber-500/20 text-amber-600">
                            {pendingCount}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => setActiveTab('update-requests')}
                    className={cn(
                        'px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px flex items-center gap-1.5',
                        activeTab === 'update-requests'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    )}
                >
                    <FileText className="h-4 w-4" />
                    Yêu cầu cập nhật
                    {updateRequestsCount > 0 && (
                        <span className="px-1.5 py-0.5 text-xs rounded-full bg-blue-500/20 text-blue-600">
                            {updateRequestsCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Search - only for 'all' tab */}
            {activeTab === 'all' && (
                <form onSubmit={handleSearch} className="flex gap-3">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm theo tên công ty..."
                            value={searchName}
                            onChange={(e) => setSearchName(e.target.value)}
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
            )}

            {/* Error */}
            {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error}
                </div>
            )}

            {/* Update Requests Table */}
            {activeTab === 'update-requests' ? (
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Công ty</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Người yêu cầu</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Thay đổi</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Ngày tạo</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Hành động</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-12 text-center">
                                            <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                                            <p className="mt-2 text-sm text-muted-foreground">Đang tải...</p>
                                        </td>
                                    </tr>
                                ) : updateRequests.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-4 py-12 text-center text-muted-foreground">
                                            Không có yêu cầu cập nhật nào
                                        </td>
                                    </tr>
                                ) : (
                                    updateRequests.map((request) => (
                                        <tr key={request.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3">
                                                <span className="font-medium">{request.companyName}</span>
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {request.requesterName}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2 text-sm">
                                                    {request.infoChanges && Object.keys(request.infoChanges).filter(k => (request.infoChanges as any)[k]).length > 0 && (
                                                        <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-600 text-xs">
                                                            Thông tin
                                                        </span>
                                                    )}
                                                    {request.documentChanges && request.documentChanges.filter(d => d.action !== 'KEEP').length > 0 && (
                                                        <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 text-xs">
                                                            Tài liệu
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">
                                                {new Date(request.createdAt).toLocaleDateString('vi-VN')}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => router.push(`/admin/companies/update-requests/${request.id}`)}
                                                        className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleProcessUpdateRequest(request.id, true)}
                                                        disabled={processingId === request.id}
                                                        className="p-2 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                                                        title="Phê duyệt"
                                                    >
                                                        {processingId === request.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Check className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleProcessUpdateRequest(request.id, false)}
                                                        disabled={processingId === request.id}
                                                        className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                                                        title="Từ chối"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : activeTab === 'pending' ? (
                /* Pending Companies Table */
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Công ty</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Website</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Địa điểm</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Quy mô</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Ngày tạo</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Hành động</th>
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
                                ) : pendingCompanies.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                                            Không có công ty nào chờ duyệt
                                        </td>
                                    </tr>
                                ) : (
                                    pendingCompanies.map((company) => (
                                        <tr key={company.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                                                        {(company.logo || company.logoUrl) ? (
                                                            <img
                                                                src={company.logo || company.logoUrl}
                                                                alt={company.name}
                                                                className="w-10 h-10 object-cover"
                                                            />
                                                        ) : (
                                                            <Building2 className="h-5 w-5 text-primary" />
                                                        )}
                                                    </div>
                                                    <span className="font-medium">{company.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {company.website ? (
                                                    <a
                                                        href={company.website}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-1 text-sm text-primary hover:underline"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        Xem
                                                    </a>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {company.address || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {company.companySize || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">
                                                {new Date(company.createdAt).toLocaleDateString('vi-VN')}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => router.push(`/admin/companies/pending/${company.id}`)}
                                                        className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleVerify(company.id, true)}
                                                        disabled={processingId === company.id}
                                                        className="p-2 rounded-lg bg-green-500/10 text-green-500 hover:bg-green-500/20 transition-colors disabled:opacity-50"
                                                        title="Phê duyệt"
                                                    >
                                                        {processingId === company.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Check className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => handleVerify(company.id, false)}
                                                        disabled={processingId === company.id}
                                                        className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors disabled:opacity-50"
                                                        title="Từ chối"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* All Companies Table */
                <div className="bg-card rounded-xl border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted/50">
                                <tr>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Công ty</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Website</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Địa điểm</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Quy mô</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Trạng thái</th>
                                    <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Ngày tạo</th>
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
                                ) : companies.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                                            Không tìm thấy công ty nào
                                        </td>
                                    </tr>
                                ) : (
                                    companies.map((company) => (
                                        <tr key={company.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                                                        {(company.logo || company.logoUrl) ? (
                                                            <img
                                                                src={company.logo || company.logoUrl}
                                                                alt={company.name}
                                                                className="w-10 h-10 object-cover"
                                                            />
                                                        ) : (
                                                            <Building2 className="h-5 w-5 text-primary" />
                                                        )}
                                                    </div>
                                                    <span className="font-medium">{company.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                {company.website ? (
                                                    <a
                                                        href={company.website}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-1 text-sm text-primary hover:underline"
                                                    >
                                                        <ExternalLink className="h-3.5 w-3.5" />
                                                        Xem
                                                    </a>
                                                ) : (
                                                    <span className="text-sm text-muted-foreground">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {company.address || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-sm">
                                                {company.companySize || '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge verified={company.verified} />
                                            </td>
                                            <td className="px-4 py-3 text-sm text-muted-foreground">
                                                {new Date(company.createdAt).toLocaleDateString('vi-VN')}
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
            )}
        </div>
    );
}
