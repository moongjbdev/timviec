'use client';

import { useState, useRef } from 'react';
import { useAuth } from '@/lib/hooks';
import { usersApi } from '@/lib/api/users';
import { toast } from 'sonner';
import {
    Settings,
    User,
    Lock,
    Bell,
    Camera,
    Loader2,
    Eye,
    EyeOff,
    Check,
    Building2,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

type TabType = 'profile' | 'password' | 'notifications';

export default function RecruiterSettingsPage() {
    const { user, refreshUser } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('profile');
    const [uploading, setUploading] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Password form state
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    // Notification preferences
    const [notifications, setNotifications] = useState({
        emailNewApplications: true,
        emailApplicationUpdates: true,
        emailMarketing: false,
    });

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Vui lòng chọn file ảnh');
            return;
        }

        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Ảnh không được vượt quá 5MB');
            return;
        }

        setUploading(true);
        try {
            await usersApi.uploadAvatar(file);
            await refreshUser?.();
            toast.success('Cập nhật ảnh đại diện thành công');
        } catch (error: any) {
            console.error('Failed to upload avatar:', error);
            toast.error(error.response?.data?.message || 'Không thể cập nhật ảnh đại diện');
        } finally {
            setUploading(false);
        }
    };

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            toast.error('Mật khẩu xác nhận không khớp');
            return;
        }

        if (passwordForm.newPassword.length < 6) {
            toast.error('Mật khẩu mới phải có ít nhất 6 ký tự');
            return;
        }

        setChangingPassword(true);
        try {
            await usersApi.changePassword({
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });
            toast.success('Đổi mật khẩu thành công');
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error: any) {
            console.error('Failed to change password:', error);
            toast.error(error.response?.data?.message || 'Không thể đổi mật khẩu');
        } finally {
            setChangingPassword(false);
        }
    };

    const handleSaveNotifications = () => {
        // In a real app, this would call an API
        toast.success('Đã lưu cài đặt thông báo');
    };

    const tabs = [
        { id: 'profile' as TabType, label: 'Ảnh đại diện', icon: User },
        { id: 'password' as TabType, label: 'Đổi mật khẩu', icon: Lock },
        { id: 'notifications' as TabType, label: 'Thông báo', icon: Bell },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Settings className="h-6 w-6 text-primary" />
                    Cài đặt tài khoản
                </h1>
                <p className="text-muted-foreground mt-1">
                    Quản lý thông tin tài khoản nhà tuyển dụng
                </p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
                {/* Sidebar */}
                <div className="lg:w-64 shrink-0">
                    <nav className="bg-card rounded-xl border border-border p-2 space-y-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
                                    activeTab === tab.id
                                        ? 'bg-primary text-primary-foreground'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                )}
                            >
                                <tab.icon className="h-4 w-4" />
                                {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Content */}
                <div className="flex-1">
                    <div className="bg-card rounded-xl border border-border p-6">
                        {/* Profile Tab - Avatar */}
                        {activeTab === 'profile' && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold">Ảnh đại diện</h2>
                                    <p className="text-sm text-muted-foreground">
                                        Ảnh này sẽ hiển thị khi bạn tương tác với ứng viên
                                    </p>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="relative group">
                                        <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden ring-4 ring-background shadow-lg">
                                            {user?.avatarUrl ? (
                                                <img
                                                    src={user.avatarUrl}
                                                    alt={user.fullName}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <User className="h-10 w-10 text-muted-foreground" />
                                            )}
                                        </div>
                                        <button
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={uploading}
                                            className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            {uploading ? (
                                                <Loader2 className="h-6 w-6 text-white animate-spin" />
                                            ) : (
                                                <Camera className="h-6 w-6 text-white" />
                                            )}
                                        </button>
                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarUpload}
                                            className="hidden"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Button
                                            variant="outline"
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={uploading}
                                        >
                                            {uploading ? (
                                                <>
                                                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                    Đang tải...
                                                </>
                                            ) : (
                                                <>
                                                    <Camera className="h-4 w-4 mr-2" />
                                                    Thay đổi ảnh
                                                </>
                                            )}
                                        </Button>
                                        <p className="text-xs text-muted-foreground">
                                            JPG, PNG hoặc GIF. Tối đa 5MB.
                                        </p>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-border">
                                    <h3 className="font-medium mb-2">Thông tin tài khoản</h3>
                                    <div className="grid gap-2 text-sm">
                                        <div className="flex justify-between py-2 border-b border-border/50">
                                            <span className="text-muted-foreground">Họ tên</span>
                                            <span className="font-medium">{user?.fullName || '-'}</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-border/50">
                                            <span className="text-muted-foreground">Email</span>
                                            <span className="font-medium">{user?.email || '-'}</span>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-border/50">
                                            <span className="text-muted-foreground">Vai trò</span>
                                            <span className="font-medium flex items-center gap-1">
                                                <Building2 className="h-3 w-3" />
                                                Nhà tuyển dụng
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Password Tab */}
                        {activeTab === 'password' && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold">Đổi mật khẩu</h2>
                                    <p className="text-sm text-muted-foreground">
                                        Cập nhật mật khẩu để bảo vệ tài khoản của bạn
                                    </p>
                                </div>

                                <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
                                    <div className="space-y-2">
                                        <Label htmlFor="currentPassword">Mật khẩu hiện tại</Label>
                                        <div className="relative">
                                            <Input
                                                id="currentPassword"
                                                type={showCurrentPassword ? 'text' : 'password'}
                                                value={passwordForm.currentPassword}
                                                onChange={(e) =>
                                                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                                                }
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="newPassword">Mật khẩu mới</Label>
                                        <div className="relative">
                                            <Input
                                                id="newPassword"
                                                type={showNewPassword ? 'text' : 'password'}
                                                value={passwordForm.newPassword}
                                                onChange={(e) =>
                                                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                                                }
                                                required
                                                minLength={6}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="confirmPassword">Xác nhận mật khẩu mới</Label>
                                        <div className="relative">
                                            <Input
                                                id="confirmPassword"
                                                type={showConfirmPassword ? 'text' : 'password'}
                                                value={passwordForm.confirmPassword}
                                                onChange={(e) =>
                                                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                                                }
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                            >
                                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    <Button type="submit" disabled={changingPassword}>
                                        {changingPassword ? (
                                            <>
                                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                Đang xử lý...
                                            </>
                                        ) : (
                                            <>
                                                <Check className="h-4 w-4 mr-2" />
                                                Cập nhật mật khẩu
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </div>
                        )}

                        {/* Notifications Tab */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold">Cài đặt thông báo</h2>
                                    <p className="text-sm text-muted-foreground">
                                        Chọn những thông báo bạn muốn nhận
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                                        <div>
                                            <p className="font-medium">Đơn ứng tuyển mới</p>
                                            <p className="text-sm text-muted-foreground">
                                                Nhận thông báo khi có ứng viên mới nộp đơn
                                            </p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailNewApplications}
                                            onCheckedChange={(checked) =>
                                                setNotifications({ ...notifications, emailNewApplications: checked })
                                            }
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                                        <div>
                                            <p className="font-medium">Cập nhật từ ứng viên</p>
                                            <p className="text-sm text-muted-foreground">
                                                Nhận thông báo khi ứng viên cập nhật hồ sơ hoặc rút đơn
                                            </p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailApplicationUpdates}
                                            onCheckedChange={(checked) =>
                                                setNotifications({ ...notifications, emailApplicationUpdates: checked })
                                            }
                                        />
                                    </div>

                                    <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                                        <div>
                                            <p className="font-medium">Tin tức và ưu đãi</p>
                                            <p className="text-sm text-muted-foreground">
                                                Nhận email về sản phẩm mới, mẹo tuyển dụng và ưu đãi
                                            </p>
                                        </div>
                                        <Switch
                                            checked={notifications.emailMarketing}
                                            onCheckedChange={(checked) =>
                                                setNotifications({ ...notifications, emailMarketing: checked })
                                            }
                                        />
                                    </div>
                                </div>

                                <Button onClick={handleSaveNotifications}>
                                    <Check className="h-4 w-4 mr-2" />
                                    Lưu cài đặt
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
