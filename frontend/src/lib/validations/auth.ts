import { z } from 'zod';

// Login Schema
export const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email là bắt buộc')
        .email('Email không hợp lệ'),
    password: z
        .string()
        .min(1, 'Mật khẩu là bắt buộc'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

// Register Schema
export const registerSchema = z.object({
    email: z
        .string()
        .min(1, 'Email là bắt buộc')
        .email('Email không hợp lệ'),
    password: z
        .string()
        .min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
    confirmPassword: z
        .string()
        .min(1, 'Xác nhận mật khẩu là bắt buộc'),
    fullName: z
        .string()
        .min(1, 'Họ và tên là bắt buộc')
        .min(2, 'Họ và tên phải có ít nhất 2 ký tự'),
    phone: z
        .string()
        .optional()
        .refine(
            (val) => !val || /^[0-9]{10,11}$/.test(val),
            'Số điện thoại không hợp lệ'
        ),
    role: z.enum(['CANDIDATE', 'RECRUITER'], {
        message: 'Vui lòng chọn vai trò',
    }),
    acceptTerms: z.boolean().refine((val) => val === true, {
        message: 'Bạn phải đồng ý với điều khoản sử dụng',
    }),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
});

export type RegisterFormData = z.infer<typeof registerSchema>;
