'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { candidateApi, UpdateProfileData } from '@/lib/api';
import { LocationSelect } from '@/components/common/LocationSelect';
import { useState } from 'react';

const profileSchema = z.object({
    headline: z.string().max(255).optional(),
    bio: z.string().optional(),
    yearsOfExperience: z.number().min(0).optional(),
    currentLevel: z.enum(['INTERN', 'FRESHER', 'JUNIOR', 'MIDDLE', 'SENIOR', 'LEAD', 'MANAGER']).optional(),
    location: z.string().max(255).optional(),
    availabilityStatus: z.enum(['ACTIVELY_LOOKING', 'OPEN_TO_OFFERS', 'NOT_LOOKING']).optional(),
    linkedinUrl: z.string().url().optional().or(z.literal('')),
    githubUrl: z.string().url().optional().or(z.literal('')),
    portfolioUrl: z.string().url().optional().or(z.literal('')),
});

type ProfileFormData = z.infer<typeof profileSchema>;

interface ProfileFormProps {
    initialData: any;
    onUpdateSuccess?: (data: ProfileFormData) => void;
}

export function ProfileForm({ initialData, onUpdateSuccess }: ProfileFormProps) {
    const [loading, setLoading] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors, isDirty },
    } = useForm<ProfileFormData>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            headline: initialData.headline || '',
            bio: initialData.bio || '',
            yearsOfExperience: initialData.yearsOfExperience || 0,
            currentLevel: initialData.currentLevel,
            location: initialData.location || '',
            availabilityStatus: initialData.availabilityStatus,
            linkedinUrl: initialData.linkedinUrl || '',
            githubUrl: initialData.githubUrl || '',
            portfolioUrl: initialData.portfolioUrl || '',
        },
    });

    const onSubmit = async (data: ProfileFormData) => {
        setLoading(true);
        try {
            await candidateApi.updateProfile(data as UpdateProfileData);
            toast.success('Cập nhật hồ sơ thành công');
            if (onUpdateSuccess) {
                onUpdateSuccess(data);
            }
        } catch (error: any) {
            toast.error('Lỗi khi cập nhật hồ sơ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                {/* Headline */}
                <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Chức danh / Headline</label>
                    <input
                        {...register('headline')}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                        placeholder="VD: Senior Frontend Developer"
                    />
                    {errors.headline && <p className="text-xs text-destructive mt-1">{errors.headline.message}</p>}
                </div>

                {/* Location */}
                <div>
                    <label className="block text-sm font-medium mb-1">Địa điểm</label>
                    <Controller
                        name="location"
                        control={control}
                        render={({ field }) => (
                            <LocationSelect
                                value={field.value || ''}
                                onChange={field.onChange}
                                error={!!errors.location}
                            />
                        )}
                    />
                    {errors.location && <p className="text-xs text-destructive mt-1">{errors.location.message}</p>}
                </div>

                {/* Years of Experience */}
                <div>
                    <label className="block text-sm font-medium mb-1">Số năm kinh nghiệm</label>
                    <input
                        type="number"
                        {...register('yearsOfExperience', { valueAsNumber: true })}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                    />
                    {errors.yearsOfExperience && <p className="text-xs text-destructive mt-1">{errors.yearsOfExperience.message}</p>}
                </div>

                {/* Current Level */}
                <div>
                    <label className="block text-sm font-medium mb-1">Cấp bậc hiện tại</label>
                    <select
                        {...register('currentLevel')}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                    >
                        <option value="">Chọn cấp bậc</option>
                        <option value="INTERN">Thực tập sinh</option>
                        <option value="FRESHER">Fresher</option>
                        <option value="JUNIOR">Junior</option>
                        <option value="MIDDLE">Middle</option>
                        <option value="SENIOR">Senior</option>
                        <option value="LEAD">Trưởng nhóm</option>
                        <option value="MANAGER">Quản lý</option>
                    </select>
                </div>

                {/* Availability */}
                <div>
                    <label className="block text-sm font-medium mb-1">Trạng thái tìm việc</label>
                    <select
                        {...register('availabilityStatus')}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                    >
                        <option value="">Chọn trạng thái</option>
                        <option value="ACTIVELY_LOOKING">Đang tìm việc</option>
                        <option value="OPEN_TO_OFFERS">Mở rộng cơ hội</option>
                        <option value="NOT_LOOKING">Không tìm việc</option>
                    </select>
                </div>

                {/* Bio */}
                <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Giới thiệu bản thân</label>
                    <textarea
                        {...register('bio')}
                        rows={4}
                        className="w-full p-3 rounded-lg border border-input bg-background"
                        placeholder="Mô tả ngắn gọn về kinh nghiệm và kỹ năng của bạn..."
                    />
                </div>

                {/* Social Links */}
                <div className="col-span-2">
                    <h4 className="font-medium mb-4">Liên kết mạng xã hội</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-xs font-medium mb-1">LinkedIn</label>
                            <input
                                {...register('linkedinUrl')}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                                placeholder="https://linkedin.com/in/..."
                            />
                            {errors.linkedinUrl && <p className="text-xs text-destructive mt-1">{errors.linkedinUrl.message}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-medium mb-1">GitHub</label>
                            <input
                                {...register('githubUrl')}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                                placeholder="https://github.com/..."
                            />
                            {errors.githubUrl && <p className="text-xs text-destructive mt-1">{errors.githubUrl.message}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-medium mb-1">Portfolio</label>
                            <input
                                {...register('portfolioUrl')}
                                className="w-full h-10 px-3 rounded-lg border border-input bg-background"
                                placeholder="https://..."
                            />
                            {errors.portfolioUrl && <p className="text-xs text-destructive mt-1">{errors.portfolioUrl.message}</p>}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={loading || !isDirty}
                    className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                    Lưu thay đổi
                </button>
            </div>
        </form>
    );
}
