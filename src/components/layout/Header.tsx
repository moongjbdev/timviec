'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    Briefcase,
    Menu,
    X,
    User,
    LogOut,
    ChevronDown,
    MapPin,
    Building2,
    TrendingUp,
    GraduationCap,
    Settings,
    FileText,
    Bookmark,
    LayoutDashboard,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/lib/hooks';
import { ROUTES } from '@/constants';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const navLinks = [
    { href: ROUTES.JOBS, label: 'Việc Làm', hasMega: true },
    { href: ROUTES.COMPANIES, label: 'Công Ty', hasMega: false },
];

const megaMenuItems = {
    byCategory: [
        { label: 'Công nghệ thông tin', href: '/jobs?keyword=IT', icon: TrendingUp },
        { label: 'Marketing', href: '/jobs?keyword=Marketing', icon: TrendingUp },
        { label: 'Kế toán - Tài chính', href: '/jobs?keyword=Kế toán', icon: TrendingUp },
        { label: 'Thiết kế', href: '/jobs?keyword=Thiết kế', icon: TrendingUp },
    ],
    byLocation: [
        { label: 'Hà Nội', href: '/jobs?location=ha_noi', icon: MapPin },
        { label: 'TP. Hồ Chí Minh', href: '/jobs?location=ho_chi_minh', icon: MapPin },
        { label: 'Đà Nẵng', href: '/jobs?location=da_nang', icon: MapPin },
        { label: 'Remote', href: '/jobs?remoteType=FULLY_REMOTE', icon: MapPin },
    ],
    byLevel: [
        { label: 'Thực tập sinh', href: '/jobs?experienceLevel=INTERN', icon: GraduationCap },
        { label: 'Junior', href: '/jobs?experienceLevel=JUNIOR', icon: GraduationCap },
        { label: 'Senior', href: '/jobs?experienceLevel=SENIOR', icon: GraduationCap },
        { label: 'Manager', href: '/jobs?experienceLevel=MANAGER', icon: GraduationCap },
    ],
};

export function Header() {
    const pathname = usePathname();
    const router = useRouter();
    const { user, isAuthenticated, logout, isLoggingOut } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [megaMenuOpen, setMegaMenuOpen] = useState(false);
    const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const megaMenuRef = useRef<HTMLDivElement>(null);
    const avatarMenuRef = useRef<HTMLDivElement>(null);

    const dashboardLink = user?.role === 'RECRUITER'
        ? ROUTES.EMPLOYER.DASHBOARD
        : user?.role === 'ADMIN'
            ? ROUTES.ADMIN.DASHBOARD
            : ROUTES.DASHBOARD;

    // Scroll detection
    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Click outside to close menus
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (megaMenuRef.current && !megaMenuRef.current.contains(e.target as Node)) {
                setMegaMenuOpen(false);
            }
            if (avatarMenuRef.current && !avatarMenuRef.current.contains(e.target as Node)) {
                setAvatarMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const candidateMenuItems = [
        { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
        { label: 'Hồ sơ của tôi', href: ROUTES.PROFILE, icon: User },
        { label: 'Đơn ứng tuyển', href: ROUTES.APPLICATIONS, icon: FileText },
        { label: 'Việc đã lưu', href: ROUTES.SAVED_JOBS, icon: Bookmark },
    ];

    const recruiterMenuItems = [
        { label: 'Dashboard', href: ROUTES.EMPLOYER.DASHBOARD, icon: LayoutDashboard },
        { label: 'Quản lý tin', href: ROUTES.EMPLOYER.JOBS, icon: Briefcase },
        { label: 'Đăng tin mới', href: ROUTES.EMPLOYER.NEW_JOB, icon: FileText },
        { label: 'Công ty', href: ROUTES.EMPLOYER.COMPANY, icon: Building2 },
    ];

    const adminMenuItems = [
        { label: 'Dashboard', href: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
        { label: 'Quản lý Users', href: ROUTES.ADMIN.USERS, icon: User },
        { label: 'Quản lý Công ty', href: ROUTES.ADMIN.COMPANIES, icon: Building2 },
        { label: 'Cài đặt', href: ROUTES.ADMIN.SETTINGS, icon: Settings },
    ];

    const userMenuItems = user?.role === 'RECRUITER'
        ? recruiterMenuItems
        : user?.role === 'ADMIN'
            ? adminMenuItems
            : candidateMenuItems;

    return (
        <header
            className={cn(
                'sticky top-0 z-50 w-full transition-all duration-300',
                scrolled
                    ? 'bg-background/95 backdrop-blur-md shadow-sm border-b border-border/50'
                    : 'bg-background border-b border-border'
            )}
        >
            <div className="container mx-auto flex h-16 items-center px-4">
                {/* Logo */}
                <Link href={ROUTES.HOME} className="flex items-center gap-2 shrink-0">
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                        <Briefcase className="h-4.5 w-4.5 text-primary-foreground" />
                    </div>
                    <span className="text-xl font-bold tracking-tight">
                        Jobify
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-1 ml-8">
                    {navLinks.map((link) => (
                        <div key={link.href} className="relative" ref={link.hasMega ? megaMenuRef : undefined}>
                            {link.hasMega ? (
                                <button
                                    onClick={() => setMegaMenuOpen(!megaMenuOpen)}
                                    className={cn(
                                        'flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                                        pathname === link.href || megaMenuOpen
                                            ? 'text-primary bg-primary/5'
                                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                    )}
                                >
                                    {link.label}
                                    <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', megaMenuOpen && 'rotate-180')} />
                                </button>
                            ) : (
                                <Link
                                    href={link.href}
                                    className={cn(
                                        'flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                                        pathname === link.href
                                            ? 'text-primary bg-primary/5'
                                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                    )}
                                >
                                    {link.label}
                                </Link>
                            )}

                            {/* Mega Menu Dropdown */}
                            {link.hasMega && megaMenuOpen && (
                                <div className="absolute top-full left-0 mt-2 w-[600px] bg-card rounded-xl border border-border shadow-lg p-6 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <div className="grid grid-cols-3 gap-6">
                                        {/* By Category */}
                                        <div>
                                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                                Theo ngành nghề
                                            </h4>
                                            <div className="space-y-1">
                                                {megaMenuItems.byCategory.map((item) => (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        onClick={() => setMegaMenuOpen(false)}
                                                        className="flex items-center gap-2 px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors"
                                                    >
                                                        <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                                                        {item.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>

                                        {/* By Location */}
                                        <div>
                                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                                Theo địa điểm
                                            </h4>
                                            <div className="space-y-1">
                                                {megaMenuItems.byLocation.map((item) => (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        onClick={() => setMegaMenuOpen(false)}
                                                        className="flex items-center gap-2 px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors"
                                                    >
                                                        <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                                                        {item.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>

                                        {/* By Level */}
                                        <div>
                                            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                                                Theo cấp bậc
                                            </h4>
                                            <div className="space-y-1">
                                                {megaMenuItems.byLevel.map((item) => (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        onClick={() => setMegaMenuOpen(false)}
                                                        className="flex items-center gap-2 px-2 py-1.5 text-sm rounded-md hover:bg-muted transition-colors"
                                                    >
                                                        <item.icon className="h-3.5 w-3.5 text-muted-foreground" />
                                                        {item.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* View All Jobs */}
                                    <div className="mt-4 pt-4 border-t border-border">
                                        <Link
                                            href={ROUTES.JOBS}
                                            onClick={() => setMegaMenuOpen(false)}
                                            className="flex items-center justify-center gap-2 w-full py-2 text-sm font-medium text-primary hover:bg-primary/5 rounded-lg transition-colors"
                                        >
                                            Xem tất cả việc làm
                                            <span aria-hidden="true">→</span>
                                        </Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </nav>

                {/* Right Section */}
                <div className="hidden md:flex items-center gap-2 ml-auto">
                    {isAuthenticated ? (
                        <>
                            {/* Post Job CTA (Recruiter only) */}
                            {user?.role === 'RECRUITER' && (
                                <Link
                                    href={ROUTES.EMPLOYER.NEW_JOB}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg bg-primary/10 text-primary hover:bg-primary/15 transition-colors"
                                >
                                    <Briefcase className="h-3.5 w-3.5" />
                                    Đăng tuyển
                                </Link>
                            )}

                            {/* Avatar Dropdown */}
                            <div className="relative" ref={avatarMenuRef}>
                                <button
                                    onClick={() => setAvatarMenuOpen(!avatarMenuOpen)}
                                    className={cn(
                                        'flex items-center gap-2 p-1.5 rounded-lg transition-colors',
                                        avatarMenuOpen ? 'bg-muted' : 'hover:bg-muted/50'
                                    )}
                                >
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user?.avatarUrl || ''} alt={user?.fullName || ''} />
                                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                            {user?.fullName?.[0]?.toUpperCase() || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="hidden lg:block text-left">
                                        <p className="text-sm font-medium leading-none">{user?.fullName || 'Tài khoản'}</p>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            {user?.role === 'RECRUITER' ? 'Nhà tuyển dụng' : user?.role === 'ADMIN' ? 'Admin' : 'Ứng viên'}
                                        </p>
                                    </div>
                                    <ChevronDown className={cn('h-3.5 w-3.5 text-muted-foreground transition-transform hidden lg:block', avatarMenuOpen && 'rotate-180')} />
                                </button>

                                {/* Avatar Dropdown Menu */}
                                {avatarMenuOpen && (
                                    <div className="absolute right-0 top-full mt-2 w-56 bg-card rounded-xl border border-border shadow-lg py-1 animate-in fade-in slide-in-from-top-2 duration-200">
                                        {/* User Info */}
                                        <div className="px-3 py-2 border-b border-border">
                                            <p className="text-sm font-medium">{user?.fullName}</p>
                                            <p className="text-xs text-muted-foreground">{user?.email}</p>
                                        </div>

                                        {/* Menu Items */}
                                        <div className="py-1">
                                            {userMenuItems.map((item) => (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => setAvatarMenuOpen(false)}
                                                    className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground hover:bg-muted transition-colors"
                                                >
                                                    <item.icon className="h-4 w-4 text-muted-foreground" />
                                                    {item.label}
                                                </Link>
                                            ))}
                                        </div>

                                        {/* Logout */}
                                        <div className="border-t border-border pt-1">
                                            <button
                                                onClick={() => {
                                                    setAvatarMenuOpen(false);
                                                    logout();
                                                }}
                                                disabled={isLoggingOut}
                                                className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-destructive hover:bg-destructive/5 transition-colors"
                                            >
                                                <LogOut className="h-4 w-4" />
                                                {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Link
                                href={ROUTES.LOGIN}
                                className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors rounded-lg hover:bg-muted/50"
                            >
                                Đăng nhập
                            </Link>
                            <Link
                                href={ROUTES.REGISTER}
                                className="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
                            >
                                Đăng ký
                            </Link>
                        </div>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <div className="flex items-center gap-2 ml-auto md:hidden">
                    <button
                        className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5" />
                        ) : (
                            <Menu className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-border bg-background animate-in slide-in-from-top-1 duration-200">
                    <nav className="flex flex-col p-4 gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={cn(
                                    'flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors',
                                    pathname === link.href
                                        ? 'text-primary bg-primary/5'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                )}
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                {link.label}
                            </Link>
                        ))}

                        <hr className="my-2 border-border" />

                        {isAuthenticated ? (
                            <>
                                {/* User Info */}
                                <div className="flex items-center gap-3 px-3 py-2">
                                    <Avatar className="h-10 w-10">
                                        <AvatarImage src={user?.avatarUrl || ''} alt={user?.fullName || ''} />
                                        <AvatarFallback className="text-sm bg-primary/10 text-primary">
                                            {user?.fullName?.[0]?.toUpperCase() || 'U'}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="text-sm font-medium">{user?.fullName}</p>
                                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                                    </div>
                                </div>

                                <hr className="my-2 border-border" />

                                {/* Menu Items */}
                                {userMenuItems.map((item) => (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        <item.icon className="h-4 w-4" />
                                        {item.label}
                                    </Link>
                                ))}

                                <hr className="my-2 border-border" />

                                <button
                                    onClick={() => {
                                        logout();
                                        setMobileMenuOpen(false);
                                    }}
                                    disabled={isLoggingOut}
                                    className="flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/5 rounded-lg transition-colors w-full text-left"
                                >
                                    <LogOut className="h-4 w-4" />
                                    {isLoggingOut ? 'Đang đăng xuất...' : 'Đăng xuất'}
                                </button>
                            </>
                        ) : (
                            <div className="flex flex-col gap-2 pt-2">
                                <Link
                                    href={ROUTES.LOGIN}
                                    className="flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg border border-border hover:bg-muted transition-colors"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Đăng nhập
                                </Link>
                                <Link
                                    href={ROUTES.REGISTER}
                                    className="flex items-center justify-center px-4 py-2.5 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Đăng ký
                                </Link>
                            </div>
                        )}
                    </nav>
                </div>
            )}
        </header>
    );
}
