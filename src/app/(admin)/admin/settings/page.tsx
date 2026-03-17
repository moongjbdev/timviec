'use client';

import { Settings, User, Mail, Shield, Bell, Lock, Palette } from 'lucide-react';
import { useAuth } from '@/lib/hooks';

export default function AdminSettingsPage() {
    const { user } = useAuth();

    const settingsSections = [
        {
            title: 'Thông báo',
            description: 'Cài đặt thông báo email và push notification',
            icon: Bell,
            comingSoon: true,
        },
        {
            title: 'Bảo mật',
            description: 'Đổi mật khẩu, xác thực 2 lớp',
            icon: Lock,
            comingSoon: true,
        },
        {
            title: 'Giao diện',
            description: 'Chế độ sáng/tối, ngôn ngữ',
            icon: Palette,
            comingSoon: true,
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <Settings className="h-6 w-6 text-primary" />
                    Cài đặt
                </h1>
                <p className="text-muted-foreground mt-1">
                    Quản lý tài khoản và cài đặt hệ thống
                </p>
            </div>

            {/* Admin Profile Card */}
            <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <User className="h-5 w-5 text-primary" />
                    Thông tin tài khoản
                </h2>

                <div className="flex items-start gap-6">
                    {/* Avatar */}
                    <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center">
                        {user?.avatarUrl ? (
                            <img
                                src={user.avatarUrl}
                                alt={user.fullName || 'Admin'}
                                className="w-20 h-20 rounded-full object-cover"
                            />
                        ) : (
                            <Shield className="h-8 w-8 text-red-500" />
                        )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 space-y-3">
                        <div>
                            <label className="text-xs text-muted-foreground">Họ tên</label>
                            <p className="font-medium">{user?.fullName || 'Admin'}</p>
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground">Email</label>
                            <p className="font-medium flex items-center gap-2">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                                {user?.email || 'admin@jobify.com'}
                            </p>
                        </div>
                        <div>
                            <label className="text-xs text-muted-foreground">Vai trò</label>
                            <p className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                                <Shield className="h-3.5 w-3.5" />
                                Quản trị viên
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Settings Sections */}
            <div className="grid gap-4 md:grid-cols-3">
                {settingsSections.map((section) => {
                    const Icon = section.icon;
                    return (
                        <div
                            key={section.title}
                            className="bg-card rounded-xl border border-border p-5 relative overflow-hidden"
                        >
                            {section.comingSoon && (
                                <div className="absolute top-3 right-3">
                                    <span className="px-2 py-0.5 text-xs rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                        Sắp ra mắt
                                    </span>
                                </div>
                            )}
                            <div className="flex items-start gap-4">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                    <Icon className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <h3 className="font-medium">{section.title}</h3>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        {section.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* System Info */}
            <div className="bg-card rounded-xl border border-border p-6">
                <h2 className="text-lg font-semibold mb-4">Thông tin hệ thống</h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground">Phiên bản</p>
                        <p className="font-medium mt-1">1.0.0</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground">Môi trường</p>
                        <p className="font-medium mt-1">Production</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground">API Endpoint</p>
                        <p className="font-medium mt-1 truncate">localhost:8080</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/30">
                        <p className="text-xs text-muted-foreground">Build</p>
                        <p className="font-medium mt-1">Next.js 15</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
