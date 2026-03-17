import Link from 'next/link';
import { Briefcase } from 'lucide-react';
import { ROUTES } from '@/constants';

const footerLinks = {
    company: [
        { href: '/about', label: 'Về chúng tôi' },
        { href: '/contact', label: 'Liên hệ' },
        { href: '/careers', label: 'Tuyển dụng' },
    ],
    jobSeekers: [
        { href: ROUTES.JOBS, label: 'Tìm việc làm' },
        { href: ROUTES.COMPANIES, label: 'Công ty' },
        { href: '/blog', label: 'Blog nghề nghiệp' },
    ],
    employers: [
        { href: ROUTES.EMPLOYER.DASHBOARD, label: 'Đăng tuyển' },
        { href: '/pricing', label: 'Bảng giá' },
        { href: '/employer-resources', label: 'Tài nguyên' },
    ],
};

export function Footer() {
    return (
        <footer className="border-t border-border bg-muted/30">
            <div className="container mx-auto px-4 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    {/* Brand */}
                    <div className="space-y-4">
                        <Link href={ROUTES.HOME} className="flex items-center gap-2">
                            <Briefcase className="h-6 w-6 text-primary" />
                            <span className="text-xl font-bold text-gradient">Jobify</span>
                        </Link>
                        <p className="text-sm text-muted-foreground">
                            Nền tảng tuyển dụng hàng đầu, kết nối ứng viên với cơ hội nghề nghiệp phù hợp.
                        </p>
                    </div>

                    {/* Company Links */}
                    <div>
                        <h3 className="font-semibold mb-4">Công ty</h3>
                        <ul className="space-y-2">
                            {footerLinks.company.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Job Seekers */}
                    <div>
                        <h3 className="font-semibold mb-4">Ứng viên</h3>
                        <ul className="space-y-2">
                            {footerLinks.jobSeekers.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Employers */}
                    <div>
                        <h3 className="font-semibold mb-4">Nhà tuyển dụng</h3>
                        <ul className="space-y-2">
                            {footerLinks.employers.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="text-sm text-muted-foreground hover:text-primary transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Bottom */}
                <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm text-muted-foreground">
                        © {new Date().getFullYear()} Jobify. All rights reserved.
                    </p>
                    <div className="flex gap-6">
                        <Link
                            href="/privacy"
                            className="text-sm text-muted-foreground hover:text-primary transition-colors"
                        >
                            Chính sách bảo mật
                        </Link>
                        <Link
                            href="/terms"
                            className="text-sm text-muted-foreground hover:text-primary transition-colors"
                        >
                            Điều khoản sử dụng
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
