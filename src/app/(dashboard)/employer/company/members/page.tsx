'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Users,
    UserPlus,
    Loader2,
    Shield,
    Trash2,
    Check,
    X,
    Mail,
    Phone,
    Briefcase,
    Calendar,
    ArrowLeft,
    MoreVertical,
    Building2,
} from 'lucide-react';
import { useAuth } from '@/lib/hooks';
import apiClient from '@/lib/api/client';
import { cn } from '@/lib/utils';

// Types matched with Backend DTOs
interface RecruiterProfileResponse {
    userId: string;
    email: string;
    fullName: string;
    phone?: string;
    avatarUrl?: string;
    companyId?: string;
    companyName?: string;
    isCompanyOwner?: boolean;
    jobTitle?: string;
    workEmail?: string;
    department?: string;
    verified?: boolean;
}

interface CompanyJoinRequestResponse {
    id: string;
    companyId: string;
    companyName: string;
    recruiterId: string;
    recruiterName: string;
    recruiterEmail: string;
    message?: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    requestedAt: string;
}

export default function CompanyMembersPage() {
    const router = useRouter();
    const { user } = useAuth();

    // Safety check for user role, though middleware should handle this
    // But we need to check if user has a company
    // However, we'll let the API calls fail if not allowed

    const [members, setMembers] = useState<RecruiterProfileResponse[]>([]);
    const [joinRequests, setJoinRequests] = useState<CompanyJoinRequestResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'members' | 'requests'>('members');
    const [isOwner, setIsOwner] = useState(false);
    const [companyId, setCompanyId] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Confirmation Modal State
    const [confirmModal, setConfirmModal] = useState<{
        isOpen: boolean;
        title: string;
        message: string;
        type: 'danger' | 'primary';
        onConfirm: () => void;
    }>({
        isOpen: false,
        title: '',
        message: '',
        type: 'primary',
        onConfirm: () => { },
    });

    useEffect(() => {
        const fetchCompanyAndData = async () => {
            try {
                // 1. Get my company info first to get ID and check role
                const myCompanyRes = await apiClient.get('/companies/my');
                const myCompany = myCompanyRes.data.data;

                if (!myCompany) {
                    setError('Bạn chưa tham gia công ty nào');
                    setLoading(false);
                    return;
                }

                setCompanyId(myCompany.id);

                // Check if current user is owner (based on backend response or profile)
                // The /companies/my endpoint returns CompanyDetailResponse.
                // We also need to know if the current user is the owner.
                // We can use /recruiters/me to check isCompanyOwner OR check data from context if available.
                // Let's fetch profile to be sure
                const profileRes = await apiClient.get('/recruiters/me');
                const isUserOwner = profileRes.data.data.isCompanyOwner;
                setIsOwner(isUserOwner);

                // 2. Fetch Members
                const membersRes = await apiClient.get(`/companies/${myCompany.id}/members`);
                setMembers(membersRes.data.data || []);

                // 3. Fetch Join Requests (Only if owner)
                if (isUserOwner) {
                    const requestsRes = await apiClient.get(`/companies/${myCompany.id}/join-requests`);
                    setJoinRequests(requestsRes.data.data || []);
                }

            } catch (err: any) {
                console.error('Failed to fetch data:', err);
                setError(err.response?.data?.message || 'Không thể tải thông tin thành viên');
            } finally {
                setLoading(false);
            }
        };

        fetchCompanyAndData();
    }, []);

    const handleRemoveMember = async (memberId: string, memberName: string) => {
        setConfirmModal({
            isOpen: true,
            title: 'Xóa thành viên',
            message: `Bạn có chắc muốn xóa thành viên ${memberName} khỏi công ty?`,
            type: 'danger',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
                setProcessingId(memberId);
                try {
                    if (!companyId) return;
                    await apiClient.delete(`/companies/${companyId}/members/${memberId}`);

                    // Remove from list
                    setMembers(prev => prev.filter(m => m.userId !== memberId));
                    setSuccessMessage('Đã xóa thành viên thành công');
                    setTimeout(() => setSuccessMessage(null), 3000);
                } catch (err: any) {
                    console.error('Failed to remove member:', err);
                    setError(err.response?.data?.message || 'Không thể xóa thành viên');
                } finally {
                    setProcessingId(null);
                }
            }
        });
    };

    const handleProcessRequest = async (requestId: string, approve: boolean, recruiterName: string) => {
        setConfirmModal({
            isOpen: true,
            title: approve ? 'Duyệt yêu cầu' : 'Từ chối yêu cầu',
            message: approve
                ? `Bạn có chắc muốn chấp thuận yêu cầu tham gia của ${recruiterName}?`
                : `Bạn có chắc muốn từ chối yêu cầu tham gia của ${recruiterName}?`,
            type: approve ? 'primary' : 'danger',
            onConfirm: async () => {
                setConfirmModal(prev => ({ ...prev, isOpen: false }));
                setProcessingId(requestId);
                try {
                    if (!companyId) return;
                    await apiClient.post(`/companies/${companyId}/join-requests/${requestId}/process`, {
                        approved: approve,
                        adminNote: approve ? 'Được chấp thuận bởi Owner' : 'Từ chối bởi Owner'
                    });

                    // Remove from list
                    setJoinRequests(prev => prev.filter(r => r.id !== requestId));

                    // If approved, refresh members list
                    if (approve) {
                        const membersRes = await apiClient.get(`/companies/${companyId}/members`);
                        setMembers(membersRes.data.data || []);
                    }

                    setSuccessMessage(approve ? 'Đã duyệt yêu cầu thành công' : 'Đã từ chối yêu cầu');
                    setTimeout(() => setSuccessMessage(null), 3000);
                } catch (err: any) {
                    console.error('Failed to process request:', err);
                    setError(err.response?.data?.message || 'Không thể xử lý yêu cầu');
                } finally {
                    setProcessingId(null);
                }
            }
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-6">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Quay lại
                </button>
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive flex items-center gap-2">
                    <X className="h-5 w-5" />
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <button
                        onClick={() => router.push('/employer/company')}
                        className="flex items-center gap-2 text-muted-foreground hover:text-foreground mb-2 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Quay lại thông tin công ty
                    </button>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <Users className="h-6 w-6 text-primary" />
                        Quản lý thành viên ({members.length})
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Xem danh sách thành viên và quản lý yêu cầu tham gia
                    </p>
                </div>
            </div>

            {/* Success Message Toast */}
            {
                successMessage && (
                    <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-right fade-in duration-300">
                        <Check className="h-5 w-5" />
                        {successMessage}
                    </div>
                )
            }

            {/* Tabs (Only if Owner) */}
            {
                isOwner && (
                    <div className="flex gap-2 border-b border-border mb-6">
                        <button
                            onClick={() => setActiveTab('members')}
                            className={cn(
                                'px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px flex items-center gap-2',
                                activeTab === 'members'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            )}
                        >
                            <Users className="h-4 w-4" />
                            Thành viên
                        </button>
                        <button
                            onClick={() => setActiveTab('requests')}
                            className={cn(
                                'px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px flex items-center gap-2',
                                activeTab === 'requests'
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground'
                            )}
                        >
                            <UserPlus className="h-4 w-4" />
                            Yêu cầu tham gia
                            {joinRequests.length > 0 && (
                                <span className="px-1.5 py-0.5 text-xs rounded-full bg-red-500 text-white animate-pulse">
                                    {joinRequests.length}
                                </span>
                            )}
                        </button>
                    </div>
                )
            }

            {/* Content */}
            {
                activeTab === 'members' && (
                    <div className="bg-card rounded-xl border border-border overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Thành viên</th>
                                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Liên hệ</th>
                                        <th className="text-left px-6 py-4 text-sm font-medium text-muted-foreground">Vai trò</th>
                                        {isOwner && (
                                            <th className="text-right px-6 py-4 text-sm font-medium text-muted-foreground">Hành động</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {members.length === 0 ? (
                                        <tr>
                                            <td colSpan={isOwner ? 4 : 3} className="px-6 py-12 text-center text-muted-foreground">
                                                Chưa có thành viên nào
                                            </td>
                                        </tr>
                                    ) : (
                                        members.map((member) => (
                                            <tr key={member.userId} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                                                            {member.avatarUrl ? (
                                                                <img src={member.avatarUrl} alt="" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <span className="text-primary font-medium text-lg">
                                                                    {member.fullName.charAt(0).toUpperCase()}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{member.fullName}</p>
                                                            {member.jobTitle && (
                                                                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                                                                    <Briefcase className="h-3 w-3" />
                                                                    {member.jobTitle}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        <p className="text-sm flex items-center gap-2">
                                                            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                                                            {member.email}
                                                        </p>
                                                        {member.phone && (
                                                            <p className="text-sm flex items-center gap-2 text-muted-foreground">
                                                                <Phone className="h-3.5 w-3.5" />
                                                                {member.phone}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {member.isCompanyOwner ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                                                            <Shield className="h-3 w-3" />
                                                            Owner
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">
                                                            Member
                                                        </span>
                                                    )}
                                                </td>
                                                {isOwner && (
                                                    <td className="px-6 py-4 text-right">
                                                        {!member.isCompanyOwner && (
                                                            <button
                                                                onClick={() => handleRemoveMember(member.userId, member.fullName)}
                                                                disabled={processingId === member.userId}
                                                                className="p-2 rounded-lg text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
                                                                title="Xóa thành viên"
                                                            >
                                                                {processingId === member.userId ? (
                                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="h-4 w-4" />
                                                                )}
                                                            </button>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )
            }

            {/* Content: Join Requests */}
            {
                activeTab === 'requests' && isOwner && (
                    <div className="space-y-4">
                        {joinRequests.length === 0 ? (
                            <div className="bg-card rounded-xl border border-border p-12 text-center text-muted-foreground">
                                <UserPlus className="h-10 w-10 mx-auto mb-3 opacity-50" />
                                <p>Không có yêu cầu tham gia nào</p>
                            </div>
                        ) : (
                            joinRequests.map((req) => (
                                <div key={req.id} className="bg-card rounded-xl border border-border p-4 sm:p-6 hover:shadow-sm transition-shadow">
                                    <div className="flex flex-col sm:flex-row gap-4 justify-between items-start">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
                                                <span className="text-blue-600 font-bold text-lg">
                                                    {req.recruiterName.charAt(0).toUpperCase()}
                                                </span>
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-lg">{req.recruiterName}</h3>
                                                <p className="text-sm text-muted-foreground mb-2 flex items-center gap-2">
                                                    <Mail className="h-3.5 w-3.5" />
                                                    {req.recruiterEmail}
                                                </p>

                                                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                                                    <span className="flex items-center gap-1">
                                                        <Calendar className="h-3.5 w-3.5" />
                                                        {new Date(req.requestedAt).toLocaleDateString('vi-VN')}
                                                    </span>
                                                </div>

                                                {req.message && (
                                                    <div className="bg-muted/50 p-3 rounded-lg text-sm italic">
                                                        "{req.message}"
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                                            <button
                                                onClick={() => handleProcessRequest(req.id, true, req.recruiterName)}
                                                disabled={processingId === req.id}
                                                className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                {processingId === req.id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <Check className="h-4 w-4" />
                                                )}
                                                Phê duyệt
                                            </button>
                                            <button
                                                onClick={() => handleProcessRequest(req.id, false, req.recruiterName)}
                                                disabled={processingId === req.id}
                                                className="flex-1 sm:flex-none px-4 py-2 rounded-lg bg-destructive/10 text-destructive font-medium hover:bg-destructive/20 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                                            >
                                                <X className="h-4 w-4" />
                                                Từ chối
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )
            }

            {/* Confirmation Modal */}
            {
                confirmModal.isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                        <div className="bg-background rounded-xl shadow-lg max-w-sm w-full p-6 space-y-4 animate-in fade-in zoom-in duration-200">
                            <h3 className="text-lg font-semibold">{confirmModal.title}</h3>
                            <p className="text-muted-foreground">{confirmModal.message}</p>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                                    className="px-4 py-2 rounded-lg border border-input hover:bg-muted transition-colors"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={confirmModal.onConfirm}
                                    className={cn(
                                        "px-4 py-2 rounded-lg text-white font-medium transition-colors",
                                        confirmModal.type === 'danger' ? "bg-destructive hover:bg-destructive/90" : "bg-primary hover:bg-primary/90"
                                    )}
                                >
                                    Xác nhận
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
