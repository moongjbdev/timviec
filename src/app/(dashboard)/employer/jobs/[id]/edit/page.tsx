'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import {
    ArrowLeft,
    Briefcase,
    Loader2,
    MapPin,
    DollarSign,
    Clock,
    FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import apiClient from '@/lib/api/client';
import { ROUTES } from '@/constants';

const jobSchema = z.object({
    title: z.string().min(5, 'Tiêu đề phải có ít nhất 5 ký tự'),
    description: z.string().min(50, 'Mô tả phải có ít nhất 50 ký tự'),
    requirements: z.string().min(20, 'Yêu cầu phải có ít nhất 20 ký tự'),
    benefits: z.string().optional(),
    location: z.string().min(2, 'Vui lòng nhập địa điểm'),
    jobType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'REMOTE']),
    experienceLevel: z.enum(['INTERN', 'FRESHER', 'JUNIOR', 'MIDDLE', 'SENIOR', 'LEAD', 'MANAGER']),
    salaryMin: z.preprocess(
        (val) => {
            if (val === null || val === undefined || val === '') return undefined;
            return Number(val);
        },
        z.number().min(0, 'Lương tối thiểu phải không âm').optional()
    ),
    salaryMax: z.preprocess(
        (val) => {
            if (val === null || val === undefined || val === '') return undefined;
            return Number(val);
        },
        z.number().min(0, 'Lương tối đa phải không âm').optional()
    ),
    status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED']),
    expiresAt: z.string().optional(),
});

type JobFormData = z.infer<typeof jobSchema>;

const jobTypes = [
    { value: 'FULL_TIME', label: 'Toàn thời gian' },
    { value: 'PART_TIME', label: 'Bán thời gian' },
    { value: 'CONTRACT', label: 'Hợp đồng' },
    { value: 'INTERNSHIP', label: 'Thực tập' },
    // Removed REMOTE
];

const experienceLevels = [
    { value: 'INTERN', label: 'Thực tập sinh' },
    { value: 'FRESHER', label: 'Fresher' },
    { value: 'JUNIOR', label: 'Junior' },
    { value: 'MIDDLE', label: 'Middle' },
    { value: 'SENIOR', label: 'Senior' },
    { value: 'LEAD', label: 'Team Lead' },
    { value: 'MANAGER', label: 'Manager' },
];

const statusOptions = [
    { value: 'DRAFT', label: 'Bản nháp' },
    { value: 'PUBLISHED', label: 'Đang tuyển' }, // Updated label/value
    { value: 'CLOSED', label: 'Đã đóng' },
];

export default function EditJobPage() {
    const router = useRouter();
    const params = useParams();
    const jobId = params.id as string;

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    // Removed error state, using toast instead

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<JobFormData>({
        resolver: zodResolver(jobSchema),
    });

    useEffect(() => {
        const fetchJob = async () => {
            try {
                const response = await apiClient.get(`/jobs/${jobId}`);
                const job = response.data.data;
                reset({
                    title: job.title,
                    description: job.description,
                    requirements: job.requirements,
                    benefits: job.benefits || '',
                    location: job.location,
                    jobType: job.jobType,
                    experienceLevel: job.experienceLevel,
                    salaryMin: job.salaryMin,
                    salaryMax: job.salaryMax,
                    status: job.status, // Ensure DB status matches enum
                    expiresAt: job.expiresAt?.split('T')[0] || '',
                });
            } catch (err) {
                toast.error('Không thể tải thông tin tin tuyển dụng');
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchJob();
    }, [jobId, reset]);

    const onSubmit = async (data: JobFormData) => {
        setIsSubmitting(true);

        try {
            await apiClient.patch(`/jobs/${jobId}`, {
                ...data,
                salaryMin: data.salaryMin || null,
                salaryMax: data.salaryMax || null,
                expiresAt: data.expiresAt || null,
            });
            toast.success('Cập nhật tin tuyển dụng thành công');
            router.push(ROUTES.EMPLOYER.JOBS);
        } catch (err: unknown) {
            const error = err as { response?: { data?: { message?: string } } };
            toast.error(error.response?.data?.message || 'Không thể cập nhật tin tuyển dụng');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                <span className="ml-2 text-muted-foreground">Đang tải...</span>
            </div>
        );
    }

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
                    <h1 className="text-2xl font-bold">Chỉnh sửa tin tuyển dụng</h1>
                    <p className="text-muted-foreground">Cập nhật thông tin tin tuyển dụng</p>
                </div>
            </div>

            {/* Error */}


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
                        <label className="text-sm font-medium">Tiêu đề công việc *</label>
                        <input
                            type="text"
                            className={cn(
                                'w-full h-11 px-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring',
                                errors.title ? 'border-destructive' : 'border-input'
                            )}
                            {...register('title')}
                        />
                        {errors.title && <p className="text-sm text-destructive">{errors.title.message}</p>}
                    </div>

                    {/* Status, Job Type, Experience */}
                    <div className="grid sm:grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Trạng thái *</label>
                            <select
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                                {...register('status')}
                            >
                                {statusOptions.map((s) => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Loại hình *</label>
                            <select
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                                {...register('jobType')}
                            >
                                {jobTypes.map((type) => (
                                    <option key={type.value} value={type.value}>{type.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Cấp bậc *</label>
                            <select
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                                {...register('experienceLevel')}
                            >
                                {experienceLevels.map((level) => (
                                    <option key={level.value} value={level.value}>{level.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Location */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> Địa điểm *
                        </label>
                        <input
                            type="text"
                            className={cn(
                                'w-full h-11 px-4 rounded-lg border bg-background focus:outline-none focus:ring-2 focus:ring-ring',
                                errors.location ? 'border-destructive' : 'border-input'
                            )}
                            {...register('location')}
                        />
                        {errors.location && <p className="text-sm text-destructive">{errors.location.message}</p>}
                    </div>

                    {/* Salary */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <DollarSign className="h-4 w-4" /> Mức lương (VND)
                        </label>
                        <div className="grid sm:grid-cols-2 gap-4">
                            <input
                                type="number"
                                placeholder="Tối thiểu"
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                                {...register('salaryMin')}
                            />
                            <input
                                type="number"
                                placeholder="Tối đa"
                                className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                                {...register('salaryMax')}
                            />
                        </div>
                    </div>

                    {/* Expires */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                            <Clock className="h-4 w-4" /> Hạn nộp hồ sơ
                        </label>
                        <input
                            type="date"
                            className="w-full h-11 px-4 rounded-lg border border-input bg-background"
                            {...register('expiresAt')}
                        />
                    </div>
                </div>

                {/* Job Details */}
                <div className="bg-card rounded-xl border border-border p-6 space-y-5">
                    <h2 className="font-semibold flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        Chi tiết công việc
                    </h2>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Mô tả công việc *</label>
                        <textarea
                            rows={5}
                            className={cn(
                                'w-full px-4 py-3 rounded-lg border bg-background resize-none',
                                errors.description ? 'border-destructive' : 'border-input'
                            )}
                            {...register('description')}
                        />
                        {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Yêu cầu ứng viên *</label>
                        <textarea
                            rows={4}
                            className={cn(
                                'w-full px-4 py-3 rounded-lg border bg-background resize-none',
                                errors.requirements ? 'border-destructive' : 'border-input'
                            )}
                            {...register('requirements')}
                        />
                        {errors.requirements && <p className="text-sm text-destructive">{errors.requirements.message}</p>}
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Quyền lợi</label>
                        <textarea
                            rows={3}
                            className="w-full px-4 py-3 rounded-lg border border-input bg-background resize-none"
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
                                Đang lưu...
                            </>
                        ) : (
                            'Lưu thay đổi'
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
