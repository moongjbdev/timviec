'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Briefcase,
    LayoutDashboard,
    Users,
    Building2,
    Settings,
    LogOut,
    Menu,
    X,
    Shield,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/hooks';
import { ROUTES } from '@/constants';
import { cn } from '@/lib/utils';

// Sidebar links for admin
const adminLinks = [
    { href: ROUTES.ADMIN.DASHBOARD, label: 'Tổng quan', icon: LayoutDashboard },
    { href: ROUTES.ADMIN.USERS, label: 'Quản lý Users', icon: Users },
    { href: ROUTES.ADMIN.COMPANIES, label: 'Quản lý Công ty', icon: Building2 },
    { href: ROUTES.ADMIN.JOBS, label: 'Quản lý Tin tuyển', icon: Briefcase },
    { href: ROUTES.ADMIN.SETTINGS, label: 'Cài đặt', icon: Settings },
];

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const { user, logout, isLoggingOut } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-muted/30">
            {/* Mobile Header */}
            <header className="lg:hidden sticky top-0 z-50 flex items-center justify-between px-4 h-16 bg-background border-b border-border">
                <Link href={ROUTES.HOME} className="flex items-center gap-2">
                    <Shield className="h-6 w-6 text-destructive" />
                    <span className="text-xl font-bold">Admin</span>
                </Link>
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                    {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </header>

            <div className="flex">
                {/* Sidebar */}
                <aside
                    className={cn(
                        'fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-slate-900 text-white transition-transform duration-300',
                        'lg:translate-x-0',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    )}
                >
                    {/* Logo - Desktop only */}
                    <div className="hidden lg:flex items-center gap-2 px-6 h-16 border-b border-slate-700">
                        <Shield className="h-6 w-6 text-red-400" />
                        <span className="text-xl font-bold">Admin Panel</span>
                    </div>

                    {/* User Info */}
                    <div className="px-4 py-4 border-b border-slate-700">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                                <Shield className="h-5 w-5 text-red-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{user?.fullName || 'Admin'}</p>
                                <p className="text-xs text-slate-400">Quản trị viên</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="px-3 py-4 space-y-1">
                        {adminLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={cn(
                                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-red-500 text-white'
                                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Back to main site */}
                    <div className="absolute bottom-16 left-0 right-0 px-4">
                        <Link
                            href={ROUTES.HOME}
                            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                        >
                            <Briefcase className="h-5 w-5" />
                            Về trang chính
                        </Link>
                    </div>

                    {/* Logout */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
                        <button
                            onClick={logout}
                            disabled={isLoggingOut}
                            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:bg-red-500/20 hover:text-red-400 transition-colors"
                        >
                            <LogOut className="h-5 w-5" />
                            {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                        </button>
                    </div>
                </aside>

                {/* Overlay for mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-30 bg-black/50 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Main Content */}
                <main className="flex-1 min-h-screen">
                    <div className="p-4 lg:p-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
