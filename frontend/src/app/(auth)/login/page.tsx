'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Briefcase, Eye, EyeOff, Mail, Lock, Loader2, AlertCircle } from 'lucide-react';
import { loginSchema, type LoginFormData } from '@/lib/validations/auth';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/constants';
import { cn } from '@/lib/utils';

export default function LoginPage() {
    const router = useRouter();
    const { setAuth } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await authApi.login(data);
            const { access_token, refresh_token, userId, email, fullName, avatarUrl, role, emailVerified } = response.data;

            setAuth(
                { id: userId, email, fullName, avatarUrl, role, emailVerified },
                access_token,
                refresh_token
            );

            // Redirect based on role
            if (role === 'ADMIN') {
                router.push(ROUTES.ADMIN.DASHBOARD);
            } else if (role === 'RECRUITER') {
                router.push(ROUTES.EMPLOYER.DASHBOARD);
            } else {
                // Candidate goes to homepage
                router.push(ROUTES.HOME);
            }
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="animate-scale-in">
            {/* Card */}
            <div className="bg-card rounded-2xl border border-border p-8 shadow-xl backdrop-blur-sm">
                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <Link href={ROUTES.HOME} className="flex items-center gap-2 group">
                        <div className="relative">
                            <Briefcase className="h-10 w-10 text-primary transition-transform group-hover:scale-110" />
                            <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-3xl font-bold text-gradient">Jobify</span>
                    </Link>
                </div>

                {/* Header */}
                <div className="text-center mb-8">
                    <h1 className="text-2xl font-bold mb-2">Chào mừng trở lại!</h1>
                    <p className="text-muted-foreground">
                        Đăng nhập để tiếp tục hành trình của bạn
                    </p>
                </div>

                {/* Error Alert */}
                {error && (
                    <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/20 flex items-center gap-3 animate-slide-up">
                        <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                        <p className="text-sm text-destructive">{error}</p>
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* Email */}
                    <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-medium">
                            Email
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                autoComplete="email"
                                disabled={isLoading}
                                className={cn(
                                    'w-full h-12 pl-12 pr-4 rounded-xl border bg-background input-focus-effect',
                                    errors.email ? 'border-destructive' : 'border-input'
                                )}
                                {...register('email')}
                            />
                        </div>
                        {errors.email && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.email.message}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium">
                            Mật khẩu
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                disabled={isLoading}
                                className={cn(
                                    'w-full h-12 pl-12 pr-12 rounded-xl border bg-background input-focus-effect',
                                    errors.password ? 'border-destructive' : 'border-input'
                                )}
                                {...register('password')}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                        {errors.password && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.password.message}</p>
                        )}
                    </div>

                    {/* Remember & Forgot */}
                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 cursor-pointer group">
                            <input
                                type="checkbox"
                                className="rounded border-input h-4 w-4 text-primary focus:ring-primary"
                            />
                            <span className="text-muted-foreground group-hover:text-foreground transition-colors">
                                Ghi nhớ đăng nhập
                            </span>
                        </label>
                        <Link
                            href="/forgot-password"
                            className="text-primary hover:text-primary/80 font-medium transition-colors"
                        >
                            Quên mật khẩu?
                        </Link>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-semibold 
                       hover:bg-primary/90 transition-all duration-200 btn-press
                       disabled:opacity-50 disabled:cursor-not-allowed
                       flex items-center justify-center gap-2"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Đang đăng nhập...
                            </>
                        ) : (
                            'Đăng nhập'
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div className="relative my-8">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="bg-card px-4 text-muted-foreground">hoặc</span>
                    </div>
                </div>

                {/* Register Link */}
                <p className="text-center text-sm">
                    <span className="text-muted-foreground">Chưa có tài khoản? </span>
                    <Link
                        href={ROUTES.REGISTER}
                        className="text-primary font-semibold hover:text-primary/80 transition-colors"
                    >
                        Đăng ký ngay
                    </Link>
                </p>
            </div>

            {/* Decorative elements */}
            <div className="absolute -z-10 top-0 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl opacity-50" />
            <div className="absolute -z-10 bottom-0 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl opacity-50" />
        </div>
    );
}
