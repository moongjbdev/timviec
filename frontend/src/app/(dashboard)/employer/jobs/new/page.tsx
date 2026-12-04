'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    ArrowLeft,
    Briefcase,
    Loader2,
    MapPin,
    DollarSign,
    Clock,
    FileText,
    Building2,
    Laptop,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES, VIETNAM_LOCATIONS } from '@/constants';
import { SkillSelector } from '@/components/jobs/SkillSelector';
import { LocationSelect } from '@/components/common/LocationSelect';

const jobSchema = z.object({
    title: z.string().min(5, 'Tiêu đề phải có ít nhất 5 ký tự'),
    description: z.string().min(50, 'Mô tả phải có ít nhất 50 ký tự'),
    requirements: z.string().min(20, 'Yêu cầu phải có ít nhất 20 ký tự'),
    benefits: z.string().optional(),
    location: z.string().min(2, 'Vui lòng nhập địa điểm'),
    jobType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'REMOTE']),
    remoteType: z.enum(['ONSITE', 'HYBRID', 'REMOTE']),
    experienceLevel: z.enum(['INTERN', 'FRESHER', 'JUNIOR', 'MIDDLE', 'SENIOR', 'LEAD', 'MANAGER']),
    salaryMin: z.preprocess(
        (val) => (typeof val === 'number' && isNaN(val) ? undefined : val),
        z.number().min(0, 'Lương tối thiểu phải không âm').optional()
    ),
    salaryMax: z.preprocess(
        (val) => (typeof val === 'number' && isNaN(val) ? undefined : val),
        z.number().min(0, 'Lương tối đa phải không âm').optional()
    ),
    expiresAt: z.string().optional(),
    skills: z.array(z.string()).min(1, 'Vui lòng chọn ít nhất 1 kỹ năng'),
});

type JobFormData = z.infer<typeof jobSchema>;

const jobTypes = [
    { value: 'FULL_TIME', label: 'Toàn thời gian' },
    { value: 'PART_TIME', label: 'Bán thời gian' },
    { value: 'CONTRACT', label: 'Hợp đồng' },
    { value: 'INTERNSHIP', label: 'Thực tập' },
    // Removed REMOTE from jobType as it's covered by remoteType
];

const remoteTypes = [
    { value: 'ONSITE', label: 'Tại văn phòng' },
    { value: 'HYBRID', label: 'Linh hoạt (Hybrid)' },
    { value: 'REMOTE', label: 'Làm từ xa (Remote)' },
];

const experienceLevels = [
    { value: 'INTERN', label: 'Thực tập sinh' },
    { value: 'FRESHER', label: 'Fresher (0-1 năm)' },
    { value: 'JUNIOR', label: 'Junior (1-2 năm)' },
    { value: 'MIDDLE', label: 'Middle (2-4 năm)' },
    { value: 'SENIOR', label: 'Senior (4+ năm)' },
    { value: 'LEAD', label: 'Team Lead' },
    { value: 'MANAGER', label: 'Manager' },
];

export default function NewJobPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm<JobFormData>({
        resolver: zodResolver(jobSchema),
        defaultValues: {
            jobType: 'FULL_TIME',
            remoteType: 'ONSITE',
            experienceLevel: 'JUNIOR',
            skills: [],
        },
    });

    const onSubmit = async (data: JobFormData) => {
        setIsSubmitting(true);
        setError(null);

        try {
            await apiClient.post('/jobs', {
                ...data,
                salaryMin: data.salaryMin || null,
                salaryMax: data.salaryMax || null,
                expiresAt: data.expiresAt || null,
                skills: data.skills.map(id => ({ skillId: id, isRequired: true })),
                // Ensure remoteType is sent
                remoteType: data.remoteType,
            });
            router.push(ROUTES.EMPLOYER.JOBS);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            setError(error.response?.data?.message || 'Không thể tạo tin tuyển dụng');
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href={ROUTES.EMPLOYER.JOBS}
                    className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold">Đăng tin tuyển dụng mới</h1>
                    <p className="text-muted-foreground">Điền thông tin chi tiết về vị trí tuyển dụng</p>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive">
                    {error}
                </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Basic Info */}
                <div className="bg-card rounded-xl border border-border p-6 space-y-5">
                    <h2 className="font-semibold flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-primary" />
                        Thông tin cơ bản
                    </h2>

                    {/* Title */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            Tiêu đề công việc <span className="text-destructive">*</span>
                        </label>
                        <input
                            type="text"
                            placeholder="VD: Senior Frontend Developer"
                            className={cn(
                                'w-full h-11 px-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring',
                                errors.title ? 'border-destructive' : 'border-input'
                            )}
                            {...register('title')}
                        />
                        {errors.title && (
                            <p className="text-sm text-destructive">{errors.title.message}</p>
                        )}
                    </div>

                    {/* Job Type, Remote Type & Experience */}
                    <div className="grid sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Loại hình <span className="text-destructive">*</span>
                            </label>
                            <select
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                {...register('jobType')}
                            >
                                {jobTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Hình thức <span className="text-destructive">*</span>
                            </label>
                            <select
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                {...register('remoteType')}
                            >
                                {remoteTypes.map((type) => (
                                    <option key={type.value} value={type.value}>
                                        {type.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">
                                Cấp bậc <span className="text-destructive">*</span>
                            </label>
                            <select
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                {...register('experienceLevel')}
                            >
                                {experienceLevels.map((level) => (
                                    <option key={level.value} value={level.value}>
                                        {level.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            Địa điểm <span className="text-destructive">*</span>
                        </label>
                        <Controller
                            name="location"
                            control={control}
                            render={({ field }) => (
                                <LocationSelect
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={!!errors.location}
                                />
                            )}
                        />
                        {errors.location && (
                            <p className="text-sm text-destructive">{errors.location.message}</p>
                        )}
                    </div>

                    {/* Salary */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <DollarSign className="h-4 w-4" />
                            Mức lương (VND)
                        </label>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <input
                                type="number"
                                placeholder="Tối thiểu"
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                {...register('salaryMin', { valueAsNumber: true })}
                            />
                            <input
                                type="number"
                                placeholder="Tối đa"
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                                {...register('salaryMax', { valueAsNumber: true })}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground">Để trống nếu thỏa thuận</p>
                    </div>

                    {/* Expires */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            Hạn nộp hồ sơ
                        </label>
                        <input
                            type="date"
                            className="w-full h-11 px-4 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring"
                            {...register('expiresAt')}
                        />
                    </div>
                </div>

                {/* Requirements */}
                <div className="bg-card rounded-xl border border-border p-6 space-y-5">
                    <h2 className="font-semibold flex items-center gap-2">
                        <Laptop className="h-5 w-5 text-primary" />
                        Yêu cầu chuyên môn
                    </h2>

                    {/* Skills */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            Kỹ năng chuyên môn <span className="text-destructive">*</span>
                        </label>
                        <Controller
                            control={control}
                            name="skills"
                            render={({ field }) => (
                                <SkillSelector
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.skills?.message}
                                />
                            )}
                        />
                    </div>
                </div>

                {/* Job Details */}
                <div className="bg-card rounded-xl border border-border p-6 space-y-5">
                    <h2 className="font-semibold flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        Chi tiết công việc
                    </h2>

                    {/* Description */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            Mô tả công việc <span className="text-destructive">*</span>
                        </label>
                        <textarea
                            rows={5}
                            placeholder="Mô tả chi tiết về công việc, trách nhiệm..."
                            className={cn(
                                'w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none',
                                errors.description ? 'border-destructive' : 'border-input'
                            )}
                            {...register('description')}
                        />
                        {errors.description && (
                            <p className="text-sm text-destructive">{errors.description.message}</p>
                        )}
                    </div>

                    {/* Requirements */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            Yêu cầu ứng viên <span className="text-destructive">*</span>
                        </label>
                        <textarea
                            rows={4}
                            placeholder="Kỹ năng, kinh nghiệm, bằng cấp cần có..."
                            className={cn(
                                'w-full px-4 py-3 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none',
                                errors.requirements ? 'border-destructive' : 'border-input'
                            )}
                            {...register('requirements')}
                        />
                        {errors.requirements && (
                            <p className="text-sm text-destructive">{errors.requirements.message}</p>
                        )}
                    </div>

                    {/* Benefits */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Quyền lợi</label>
                        <textarea
                            rows={3}
                            placeholder="Lương thưởng, bảo hiểm, du lịch..."
                            className="w-full px-4 py-3 rounded-lg border border-input bg-background focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                            {...register('benefits')}
                        />
                    </div>
                </div>

                {/* Submit */}
                <div className="flex justify-end gap-3">
                    <Link
                        href={ROUTES.EMPLOYER.JOBS}
                        className="px-6 py-2.5 rounded-lg border border-border font-medium hover:bg-muted transition-colors"
                    >
                        Hủy
                    </Link>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Đang tạo...
                            </>
                        ) : (
                            'Đăng tin'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
