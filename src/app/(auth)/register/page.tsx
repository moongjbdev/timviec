'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Briefcase,
    Eye,
    EyeOff,
    Mail,
    Lock,
    User,
    Phone,
    Loader2,
    AlertCircle,
    UserCircle,
    Building2,
    Check,
} from 'lucide-react';
import { registerSchema, type RegisterFormData } from '@/lib/validations/auth';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/stores';
import { ROUTES } from '@/constants';
import { cn } from '@/lib/utils';

type RoleType = 'CANDIDATE' | 'RECRUITER';

const roleOptions: { value: RoleType; label: string; description: string; icon: React.ElementType }[] = [
    {
        value: 'CANDIDATE',
        label: 'Ứng viên',
        description: 'Tìm kiếm công việc phù hợp',
        icon: UserCircle,
    },
    {
        value: 'RECRUITER',
        label: 'Nhà tuyển dụng',
        description: 'Đăng tin và tìm ứng viên',
        icon: Building2,
    },
];

export default function RegisterPage() {
    const router = useRouter();
    const { setAuth } = useAuthStore();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: '',
            password: '',
            confirmPassword: '',
            fullName: '',
            phone: '',
            role: undefined,
            acceptTerms: false,
        },
    });

    const selectedRole = watch('role');

    const onSubmit = async (data: RegisterFormData) => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await authApi.register({
                email: data.email,
                password: data.password,
                fullName: data.fullName,
                phone: data.phone || undefined,
                role: data.role,
            });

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
            setError(error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="animate-scale-in py-4">
            {/* Card */}
            <div className="bg-card rounded-2xl border border-border p-8 shadow-xl backdrop-blur-sm">
                {/* Logo */}
                <div className="flex justify-center mb-6">
                    <Link href={ROUTES.HOME} className="flex items-center gap-2 group">
                        <div className="relative">
                            <Briefcase className="h-10 w-10 text-primary transition-transform group-hover:scale-110" />
                            <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-3xl font-bold text-gradient">Jobify</span>
                    </Link>
                </div>

                {/* Header */}
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold mb-2">Tạo tài khoản</h1>
                    <p className="text-muted-foreground">
                        Bắt đầu hành trình sự nghiệp của bạn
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
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Role Selection */}
                    <div className="space-y-3">
                        <label className="block text-sm font-medium">
                            Bạn là <span className="text-destructive">*</span>
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            {roleOptions.map((option) => {
                                const Icon = option.icon;
                                const isSelected = selectedRole === option.value;
                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => setValue('role', option.value, { shouldValidate: true })}
                                        disabled={isLoading}
                                        className={cn(
                                            'relative p-4 rounded-xl border-2 transition-all duration-200 text-left group',
                                            isSelected
                                                ? 'border-primary bg-primary/5 shadow-md'
                                                : 'border-border hover:border-primary/50 hover:bg-muted/50'
                                        )}
                                    >
                                        {isSelected && (
                                            <div className="absolute top-2 right-2">
                                                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                                                    <Check className="h-3 w-3 text-primary-foreground" />
                                                </div>
                                            </div>
                                        )}
                                        <Icon
                                            className={cn(
                                                'h-8 w-8 mb-2 transition-colors',
                                                isSelected ? 'text-primary' : 'text-muted-foreground group-hover:text-primary'
                                            )}
                                        />
                                        <div className="font-semibold">{option.label}</div>
                                        <div className="text-xs text-muted-foreground">{option.description}</div>
                                    </button>
                                );
                            })}
                        </div>
                        {errors.role && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.role.message}</p>
                        )}
                    </div>

                    {/* Full Name */}
                    <div className="space-y-2">
                        <label htmlFor="fullName" className="block text-sm font-medium">
                            Họ và tên <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                id="fullName"
                                type="text"
                                placeholder="Nguyễn Văn A"
                                autoComplete="name"
                                disabled={isLoading}
                                className={cn(
                                    'w-full h-12 pl-12 pr-4 rounded-xl border bg-background input-focus-effect',
                                    errors.fullName ? 'border-destructive' : 'border-input'
                                )}
                                {...register('fullName')}
                            />
                        </div>
                        {errors.fullName && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.fullName.message}</p>
                        )}
                    </div>

                    {/* Email */}
                    <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-medium">
                            Email <span className="text-destructive">*</span>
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

                    {/* Phone */}
                    <div className="space-y-2">
                        <label htmlFor="phone" className="block text-sm font-medium">
                            Số điện thoại <span className="text-muted-foreground text-xs">(không bắt buộc)</span>
                        </label>
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                id="phone"
                                type="tel"
                                placeholder="0912345678"
                                autoComplete="tel"
                                disabled={isLoading}
                                className={cn(
                                    'w-full h-12 pl-12 pr-4 rounded-xl border bg-background input-focus-effect',
                                    errors.phone ? 'border-destructive' : 'border-input'
                                )}
                                {...register('phone')}
                            />
                        </div>
                        {errors.phone && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.phone.message}</p>
                        )}
                    </div>

                    {/* Password */}
                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium">
                            Mật khẩu <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Tối thiểu 6 ký tự"
                                autoComplete="new-password"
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

                    {/* Confirm Password */}
                    <div className="space-y-2">
                        <label htmlFor="confirmPassword" className="block text-sm font-medium">
                            Xác nhận mật khẩu <span className="text-destructive">*</span>
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                            <input
                                id="confirmPassword"
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Nhập lại mật khẩu"
                                autoComplete="new-password"
                                disabled={isLoading}
                                className={cn(
                                    'w-full h-12 pl-12 pr-12 rounded-xl border bg-background input-focus-effect',
                                    errors.confirmPassword ? 'border-destructive' : 'border-input'
                                )}
                                {...register('confirmPassword')}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                        </div>
                        {errors.confirmPassword && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.confirmPassword.message}</p>
                        )}
                    </div>

                    {/* Terms Checkbox */}
                    <div className="space-y-2">
                        <label className="flex items-start gap-3 cursor-pointer group">
                            <input
                                type="checkbox"
                                disabled={isLoading}
                                className="mt-1 rounded border-input h-4 w-4 text-primary focus:ring-primary"
                                {...register('acceptTerms')}
                            />
                            <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                                Tôi đồng ý với{' '}
                                <Link href="/terms" className="text-primary hover:underline font-medium">
                                    Điều khoản sử dụng
                                </Link>{' '}
                                và{' '}
                                <Link href="/privacy" className="text-primary hover:underline font-medium">
                                    Chính sách bảo mật
                                </Link>
                            </span>
                        </label>
                        {errors.acceptTerms && (
                            <p className="text-sm text-destructive animate-slide-up">{errors.acceptTerms.message}</p>
                        )}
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
                                Đang đăng ký...
                            </>
                        ) : (
                            'Đăng ký'
                        )}
                    </button>
                </form>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="bg-card px-4 text-muted-foreground">hoặc</span>
                    </div>
                </div>

                {/* Login Link */}
                <p className="text-center text-sm">
                    <span className="text-muted-foreground">Đã có tài khoản? </span>
                    <Link
                        href={ROUTES.LOGIN}
                        className="text-primary font-semibold hover:text-primary/80 transition-colors"
                    >
                        Đăng nhập
                    </Link>
                </p>
            </div>

            {/* Decorative elements */}
            <div className="absolute -z-10 top-0 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl opacity-50" />
            <div className="absolute -z-10 bottom-0 right-0 w-72 h-72 bg-accent/10 rounded-full blur-3xl opacity-50" />
        </div>
    );
}
