'use client';

import { useEffect, useState } from 'react';
import { Search, Users, Mail, Shield, Loader2, Lock, Unlock, AlertTriangle } from 'lucide-react';
import { adminApi } from '@/lib/api/admin';
import type { AdminUserResponse } from '@/types/admin';
import { cn } from '@/lib/utils';

// Role badge component
function RoleBadge({ role }: { role: string }) {
    const config = {
        ADMIN: { label: 'Admin', className: 'bg-red-500/10 text-red-500 border-red-500/20' },
        RECRUITER: { label: 'Nhà tuyển dụng', className: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
        CANDIDATE: { label: 'Ứng viên', className: 'bg-green-500/10 text-green-500 border-green-500/20' },
    }[role] || { label: role, className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' };

    return (
        <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium border', config.className)}>
            {config.label}
        </span>
    );
}

// Status badge
function StatusBadge({ status }: { status: string }) {
    const config = {
        ACTIVE: { label: 'Hoạt động', className: 'bg-green-500/10 text-green-500 border-green-500/20' },
        BANNED: { label: 'Bị khóa', className: 'bg-red-500/10 text-red-500 border-red-500/20' },
        INACTIVE: { label: 'Không hoạt động', className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' },
        SUSPENDED: { label: 'Tạm ngưng', className: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
    }[status] || { label: status, className: 'bg-gray-500/10 text-gray-500 border-gray-500/20' };

    return (
        <span className={cn('px-2.5 py-1 rounded-full text-xs font-medium border', config.className)}>
            {config.label}
        </span>
    );
}

type RoleFilter = 'ALL' | 'ADMIN' | 'RECRUITER' | 'CANDIDATE';

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUserResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchEmail, setSearchEmail] = useState('');
    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [confirmAction, setConfirmAction] = useState<{ userId: string; action: 'ACTIVE' | 'BANNED'; userName: string } | null>(null);

    const fetchUsers = async (email?: string, pageNum = 0) => {
        setLoading(true);
        setError(null);
        try {
            const response = await adminApi.getUsers({
                email: email || undefined,
                page: pageNum,
                size: 10,
            });
            setUsers(response.content);
            setTotalPages(response.totalPages);
            setTotalElements(response.totalElements);
            setPage(response.page);
        } catch (err) {
            setError('Không thể tải danh sách người dùng');
            console.error('Failed to fetch users:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchUsers(searchEmail, 0);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 0 && newPage < totalPages) {
            fetchUsers(searchEmail, newPage);
        }
    };

    const handleToggleStatus = async (userId: string, newStatus: 'ACTIVE' | 'BANNED') => {
        setActionLoading(userId);
        setConfirmAction(null);
        try {
            await adminApi.toggleUserStatus(userId, newStatus);
            // Refresh the list
            await fetchUsers(searchEmail, page);
        } catch (err) {
            console.error('Failed to toggle user status:', err);
            setError('Không thể cập nhật trạng thái người dùng');
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Users className="h-6 w-6 text-primary" />
                    Quản lý người dùng
                </h1>
                <p className="text-muted-foreground mt-1">
                    Quản lý tất cả người dùng trong hệ thống ({totalElements} người dùng)
                </p>
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-3">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input
                        type="email"
                        placeholder="Tìm kiếm theo email..."
                        value={searchEmail}
                        onChange={(e) => setSearchEmail(e.target.value)}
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

            {/* Error */}
            {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error}
                </div>
            )}

            {/* Confirm Modal */}
            {confirmAction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-card rounded-xl border border-border p-6 max-w-md w-full mx-4 shadow-xl">
                        <div className="flex items-center gap-3 mb-4">
                            <div className={cn(
                                'p-2 rounded-full',
                                confirmAction.action === 'BANNED' ? 'bg-red-500/10' : 'bg-green-500/10'
                            )}>
                                {confirmAction.action === 'BANNED' ? (
                                    <Lock className="h-5 w-5 text-red-500" />
                                ) : (
                                    <Unlock className="h-5 w-5 text-green-500" />
                                )}
                            </div>
                            <h3 className="text-lg font-semibold">
                                {confirmAction.action === 'BANNED' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                            </h3>
                        </div>
                        <p className="text-muted-foreground mb-6">
                            {confirmAction.action === 'BANNED'
                                ? `Bạn có chắc muốn khóa tài khoản "${confirmAction.userName}"? Người dùng này sẽ không thể đăng nhập.`
                                : `Bạn có chắc muốn mở khóa tài khoản "${confirmAction.userName}"?`
                            }
                        </p>
                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setConfirmAction(null)}
                                className="px-4 py-2 rounded-lg border border-border hover:bg-muted transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={() => handleToggleStatus(confirmAction.userId, confirmAction.action)}
                                className={cn(
                                    'px-4 py-2 rounded-lg font-medium transition-colors',
                                    confirmAction.action === 'BANNED'
                                        ? 'bg-red-500 text-white hover:bg-red-600'
                                        : 'bg-green-500 text-white hover:bg-green-600'
                                )}
                            >
                                {confirmAction.action === 'BANNED' ? 'Khóa' : 'Mở khóa'}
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
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Người dùng</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Email</th>
                                <th className="text-left px-4 py-3 text-sm font-medium text-muted-foreground">Vai trò</th>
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
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                                        Không tìm thấy người dùng nào
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                                                    {user.avatarUrl ? (
                                                        <img
                                                            src={user.avatarUrl}
                                                            alt={user.fullName}
                                                            className="w-10 h-10 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-sm font-medium text-primary">
                                                            {user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="font-medium">{user.fullName || 'Chưa cập nhật'}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Mail className="h-4 w-4 text-muted-foreground" />
                                                {user.email}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <RoleBadge role={user.role} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={user.status || 'ACTIVE'} />
                                        </td>
                                        <td className="px-4 py-3 text-sm text-muted-foreground">
                                            {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-center">
                                                {user.role === 'ADMIN' ? (
                                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                                        <Shield className="h-3.5 w-3.5" />
                                                        Admin
                                                    </span>
                                                ) : actionLoading === user.id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                                ) : user.status === 'BANNED' ? (
                                                    <button
                                                        onClick={() => setConfirmAction({ userId: user.id, action: 'ACTIVE', userName: user.fullName || user.email })}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-green-500/10 text-green-500 hover:bg-green-500/20 border border-green-500/20 transition-colors"
                                                        title="Mở khóa tài khoản"
                                                    >
                                                        <Unlock className="h-3.5 w-3.5" />
                                                        Mở khóa
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => setConfirmAction({ userId: user.id, action: 'BANNED', userName: user.fullName || user.email })}
                                                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 transition-colors"
                                                        title="Khóa tài khoản"
                                                    >
                                                        <Lock className="h-3.5 w-3.5" />
                                                        Khóa
                                                    </button>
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
