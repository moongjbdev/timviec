'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Briefcase,
    LayoutDashboard,
    FileText,
    Heart,
    Settings,
    User,
    LogOut,
    Menu,
    X,
    Building2,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '@/lib/hooks';
import { ROUTES } from '@/constants';
import { cn } from '@/lib/utils';

// Sidebar links for candidates
const candidateLinks = [
    { href: ROUTES.DASHBOARD, label: 'Tổng quan', icon: LayoutDashboard },
    { href: ROUTES.APPLICATIONS, label: 'Đơn ứng tuyển', icon: FileText },
    { href: ROUTES.SAVED_JOBS, label: 'Việc đã lưu', icon: Heart },
    { href: ROUTES.PROFILE, label: 'Hồ sơ', icon: User },
    { href: '/dashboard/settings', label: 'Cài đặt', icon: Settings },
];

// Sidebar links for recruiters
const recruiterLinks = [
    { href: ROUTES.EMPLOYER.DASHBOARD, label: 'Tổng quan', icon: LayoutDashboard },
    { href: ROUTES.EMPLOYER.JOBS, label: 'Tin tuyển dụng', icon: Briefcase },
    { href: ROUTES.EMPLOYER.APPLICATIONS, label: 'Đơn ứng tuyển', icon: FileText },
    { href: ROUTES.EMPLOYER.COMPANY, label: 'Công ty', icon: Building2 },
    { href: '/employer/settings', label: 'Cài đặt', icon: Settings },
];

export default function DashboardLayout({children,}: {children: React.ReactNode;}) {
    const pathname = usePathname();
    const { user, logout, isLoggingOut } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Determine which links to show based on user role
    const isRecruiter = user?.role === 'RECRUITER';
    const sidebarLinks = isRecruiter ? recruiterLinks : candidateLinks;
    const dashboardTitle = isRecruiter ? 'Nhà tuyển dụng' : 'Ứng viên';

    return (
        <div className="min-h-screen bg-muted/30">
            {/* Mobile Header */}
            <header className="lg:hidden sticky top-0 z-50 flex items-center justify-between px-4 h-16 bg-background border-b border-border">
                <Link href={ROUTES.HOME} className="flex items-center gap-2">
                    <Briefcase className="h-6 w-6 text-primary" />
                    <span className="text-xl font-bold text-gradient">Jobify</span>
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
                        'fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-background border-r border-border transition-transform duration-300',
                        'lg:translate-x-0',
                        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                    )}
                >
                    {/* Logo - Desktop only */}
                    <div className="hidden lg:flex items-center gap-2 px-6 h-16 border-b border-border">
                        <Link href={ROUTES.HOME} className="flex items-center gap-2">
                            <Briefcase className="h-6 w-6 text-primary" />
                            <span className="text-xl font-bold text-gradient">JOBIFY</span>
                        </Link>
                    </div>

                    {/* User Info */}
                    <div className="px-4 py-4 border-b border-border">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                                {user?.avatarUrl ? (
                                    <img src={user.avatarUrl} alt={user.fullName} className="w-full h-full object-cover" />
                                ) : (
                                    <User className="h-5 w-5 text-primary" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium truncate">{user?.fullName || 'Người dùng'}</p>
                                <p className="text-xs text-muted-foreground">{dashboardTitle}</p>
                            </div>
                        </div>
                    </div>

                    {/* Navigation */}
                    <nav className="px-3 py-4 space-y-1">
                        {sidebarLinks.map((link) => {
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
                                            ? 'bg-primary text-primary-foreground'
                                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                    )}
                                >
                                    <Icon className="h-5 w-5" />
                                    {link.label}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Logout */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
                        <button
                            onClick={logout}
                            disabled={isLoggingOut}
                            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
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
                <main className="flex-1 min-h-screen lg:min-h-[calc(100vh-0px)]">
                    <div className="p-4 lg:p-8">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
