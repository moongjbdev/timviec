'use client';

import { useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '@/lib/api/jobs';
import { applicationsApi } from '@/lib/api/applications';
import { savedJobsApi } from '@/lib/api/savedJobs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
    MapPin, Briefcase, DollarSign, Clock, Building2, Globe, Users,
    Bookmark, CheckCircle2, Share2, Calendar, AlertCircle, ArrowLeft,
    GraduationCap, Laptop, Eye, FileText
} from 'lucide-react';
import { formatCurrency, formatDistanceToNow } from '@/lib/utils';
import { toast } from 'sonner';
import { useState } from 'react';
import ApplyModal from '@/components/jobs/ApplyModal';
import RecommendedJobs from '@/components/jobs/RecommendedJobs';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { JOB_TYPE_LABELS, JOB_LEVEL_LABELS, REMOTE_TYPE_LABELS } from '@/constants/job-enums';

export default function JobDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const queryClient = useQueryClient();
    const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

    // 1. Fetch Job
    const { data: job, isLoading: isLoadingJob, error: jobError } = useQuery({
        queryKey: ['job', id],
        queryFn: () => jobsApi.getById(id),
        enabled: !!id,
    });

    // 2. Check Applied Status
    const { data: isApplied } = useQuery({
        queryKey: ['job-check-applied', job?.id],
        queryFn: () => applicationsApi.checkApplied(job!.id),
        enabled: !!job?.id,
        retry: false,
    });

    // 3. Check Saved Status
    const { data: isSaved } = useQuery({
        queryKey: ['job-check-saved', job?.id],
        queryFn: () => savedJobsApi.checkSaved(job!.id),
        enabled: !!job?.id,
        retry: false,
    });

    // Mutations
    const { mutate: toggleSave, isPending: isTogglingSave } = useMutation({
        mutationFn: async () => {
            if (!job?.id) return;
            if (isSaved) {
                await savedJobsApi.unsave(job.id);
            } else {
                await savedJobsApi.save(job.id);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['job-check-saved', job?.id] });
            toast.success(isSaved ? 'Đã bỏ lưu tin tuyển dụng' : 'Đã lưu tin tuyển dụng');
        },
        onError: (error: any) => {
            toast.error(error.message || 'Không thể cập nhật trạng thái lưu');
        },
    });

    if (isLoadingJob) {
        return <div className="container mx-auto py-10 max-w-6xl"><JobSkeleton /></div>;
    }

    if (jobError || !job) {
        return (
            <div className="container mx-auto py-20 text-center">
                <div className="bg-destructive/5 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                    <AlertCircle className="w-10 h-10 text-destructive" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Không tìm thấy tin tuyển dụng</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                    Tin tuyển dụng bạn đang tìm kiếm có thể đã hết hạn hoặc bị xóa. Vui lòng quay lại danh sách để tìm kiếm cơ hội khác.
                </p>
                <Button asChild size="lg"><Link href="/jobs">Quay lại tìm việc</Link></Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Navigation Bar */}
            <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b">
                <div className="container mx-auto max-w-6xl py-3 flex items-center justify-between">
                    <Link
                        href="/jobs"
                        className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Quay lại danh sách
                    </Link>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => {
                            navigator.clipboard.writeText(window.location.href);
                            toast.success('Đã sao chép liên kết');
                        }}>
                            <Share2 className="w-4 h-4 mr-2" />
                            Chia sẻ
                        </Button>
                    </div>
                </div>
            </div>

            {/* Hero Section */}
            <div className="bg-white border-b relative overflow-hidden">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
                <div className="container mx-auto max-w-6xl py-10 md:py-14 relative z-10">
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        {/* Company Logo */}
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-white border border-gray-100 shadow-sm p-4 flex items-center justify-center shrink-0">
                            {job.companyLogo ? (
                                <img
                                    src={job.companyLogo}
                                    alt={job.companyName}
                                    className="w-full h-full object-contain"
                                />
                            ) : (
                                <Building2 className="w-12 h-12 text-muted-foreground/30" />
                            )}
                        </div>

                        <div className="flex-1 space-y-4">
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                                    {job.title}
                                </h1>
                                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-base text-muted-foreground">
                                    <Link href={`/companies/${job.companyId}`} className="font-semibold text-primary hover:underline flex items-center gap-2">
                                        <Building2 className="w-4 h-4" />
                                        {job.companyName}
                                    </Link>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4" />
                                        {job.location}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4" />
                                        {formatDistanceToNow(job.createdAt)}
                                    </div>
                                    <div className="flex items-center gap-4 ml-auto lg:ml-0 border-l pl-4 border-gray-200">
                                        <div className="flex items-center gap-1.5" title="Lượt xem">
                                            <Eye className="w-4 h-4 text-muted-foreground" />
                                            <span>{job.viewsCount || 0}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5" title="Lượt ứng tuyển">
                                            <FileText className="w-4 h-4 text-muted-foreground" />
                                            <span>{job.applicationsCount || 0}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100">
                                    <Briefcase className="w-3.5 h-3.5 mr-1.5" />
                                    {JOB_TYPE_LABELS[job.jobType] || job.jobType}
                                </Badge>
                                <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium bg-purple-50 text-purple-700 hover:bg-purple-100 border-purple-100">
                                    <Users className="w-3.5 h-3.5 mr-1.5" />
                                    {JOB_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel}
                                </Badge>
                                <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-100">
                                    <DollarSign className="w-3.5 h-3.5 mr-1.5" />
                                    {job.salaryMin && job.salaryMax
                                        ? `${formatCurrency(job.salaryMin)} - ${formatCurrency(job.salaryMax)}`
                                        : 'Thỏa thuận'}
                                </Badge>
                                {job.remoteType && (
                                    <Badge variant="secondary" className="px-3 py-1.5 text-sm font-medium bg-orange-50 text-orange-700 hover:bg-orange-100 border-orange-100">
                                        <Laptop className="w-3.5 h-3.5 mr-1.5" />
                                        {REMOTE_TYPE_LABELS[job.remoteType] || job.remoteType}
                                    </Badge>
                                )}
                            </div>
                        </div>

                        {/* Primary Actions (Desktop) */}
                        <div className="hidden md:flex flex-col gap-3 min-w-[220px]">
                            {isApplied ? (
                                <Button size="lg" disabled className="w-full bg-green-50 text-green-700 border border-green-200 hover:bg-green-100">
                                    <CheckCircle2 className="w-5 h-5 mr-2" />
                                    Đã ứng tuyển
                                </Button>
                            ) : (
                                <Button size="lg" className="w-full shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-semibold" onClick={() => setIsApplyModalOpen(true)}>
                                    Ứng tuyển ngay
                                </Button>
                            )}

                            <Button
                                variant="outline"
                                size="lg"
                                className="w-full border-gray-300 hover:bg-gray-50 hover:text-primary hover:border-primary/30 transition-all"
                                onClick={() => toggleSave()}
                                disabled={isTogglingSave}
                            >
                                <Bookmark className={cn("w-5 h-5 mr-2 transition-colors", isSaved && "fill-primary text-primary")} />
                                {isSaved ? 'Đã lưu tin' : 'Lưu tin này'}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto max-w-6xl py-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Main Content */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Job Overview Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <OverviewCard
                                icon={Briefcase}
                                label="Kinh nghiệm"
                                value={JOB_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel}
                            />
                            <OverviewCard
                                icon={GraduationCap}
                                label="Cấp bậc"
                                value={JOB_TYPE_LABELS[job.jobType] || job.jobType}
                            />
                            <OverviewCard
                                icon={Clock}
                                label="Hạn nộp"
                                value={job.deadline ? new Date(job.deadline).toLocaleDateString('vi-VN') : 'Không giới hạn'}
                            />
                            <OverviewCard
                                icon={DollarSign}
                                label="Mức lương"
                                value={job.salaryMin ? `${formatCurrency(job.salaryMin)}` : 'Thỏa thuận'}
                            />
                        </div>

                        {/* Description Sections */}
                        <Card className="border-none shadow-sm ring-1 ring-gray-200">
                            <CardContent className="p-8 space-y-8">
                                <section>
                                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                                        <div className="w-1.5 h-6 bg-primary rounded-full" />
                                        Mô tả công việc
                                    </h2>
                                    <div className="prose prose-gray max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                                        {job.description}
                                    </div>
                                </section>

                                <Separator />

                                <section>
                                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                                        <div className="w-1.5 h-6 bg-primary rounded-full" />
                                        Yêu cầu công việc
                                    </h2>
                                    <div className="prose prose-gray max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                                        {job.requirements}
                                    </div>
                                </section>

                                {job.responsibilities && (
                                    <>
                                        <Separator />
                                        <section>
                                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                                                <div className="w-1.5 h-6 bg-primary rounded-full" />
                                                Trách nhiệm
                                            </h2>
                                            <div className="prose prose-gray max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                                                {job.responsibilities}
                                            </div>
                                        </section>
                                    </>
                                )}

                                {job.benefits && (
                                    <>
                                        <Separator />
                                        <section>
                                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                                                <div className="w-1.5 h-6 bg-primary rounded-full" />
                                                Quyền lợi
                                            </h2>
                                            <div className="prose prose-gray max-w-none text-muted-foreground whitespace-pre-wrap leading-relaxed">
                                                {job.benefits}
                                            </div>
                                        </section>
                                    </>
                                )}

                                {/* Skills */}
                                {job.skills && job.skills.length > 0 && (
                                    <>
                                        <Separator />
                                        <section>
                                            <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-gray-900">
                                                <div className="w-1.5 h-6 bg-primary rounded-full" />
                                                Kỹ năng yêu cầu
                                            </h2>
                                            <div className="flex flex-wrap gap-2">
                                                {job.skills.map((skill: any) => (
                                                    <Badge
                                                        key={skill.id}
                                                        variant="secondary"
                                                        className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 border-transparent transition-colors"
                                                    >
                                                        {skill.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        </section>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column: Sidebar */}
                    <div className="lg:col-span-4 space-y-6">
                        {/* Company Card */}
                        <Card className="border-none shadow-sm ring-1 ring-gray-200 overflow-hidden">
                            <div className="h-24 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent relative">
                                <div className="absolute -bottom-10 left-6">
                                    <div className="w-20 h-20 rounded-xl bg-white border border-gray-200 p-2 flex items-center justify-center shadow-sm">
                                        {job.companyLogo ? (
                                            <img
                                                src={job.companyLogo}
                                                alt={job.companyName}
                                                className="w-full h-full object-contain rounded-lg"
                                            />
                                        ) : (
                                            <Building2 className="w-10 h-10 text-muted-foreground/30" />
                                        )}
                                    </div>
                                </div>
                            </div>
                            <CardHeader className="pt-12 pb-4 px-6">
                                <Link href={`/companies/${job.companyId}`} className="hover:underline">
                                    <CardTitle className="text-lg font-bold text-gray-900">{job.companyName}</CardTitle>
                                </Link>
                                <p className="text-sm text-muted-foreground">Công nghệ & Dịch vụ</p>
                            </CardHeader>
                            <CardContent className="px-6 pb-6 space-y-5">
                                <div className="space-y-3 text-sm">
                                    {job.companyName && (
                                        <div className="flex items-center gap-3 text-muted-foreground">
                                            <Globe className="w-4 h-4 shrink-0" />
                                            <a
                                                href="#"
                                                className="text-primary hover:underline hover:text-primary/80 truncate transition-colors"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                {job.companyName ? `https://www.${job.companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com` : 'Website'}
                                            </a>
                                        </div>
                                    )}
                                    <div className="flex items-start gap-3 text-muted-foreground">
                                        <MapPin className="w-4 h-4 shrink-0 mt-0.5" />
                                        <span className="line-clamp-2">{job.location}</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-muted-foreground">
                                        <Users className="w-4 h-4 shrink-0" />
                                        <span>50-100 Nhân viên</span>
                                    </div>
                                    <div className="flex items-center gap-3 text-muted-foreground">
                                        <Calendar className="w-4 h-4 shrink-0" />
                                        <span>Thứ 2 - Thứ 6</span>
                                    </div>
                                </div>

                                <Button variant="outline" className="w-full border-primary/20 text-primary hover:bg-primary/5 hover:text-primary transition-colors" asChild>
                                    <Link href={`/companies/${job.companyId}`}>Xem hồ sơ công ty</Link>
                                </Button>
                            </CardContent>
                        </Card>

                        {/* Safety Warning (Optional Trust Signal) */}
                        <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100 flex gap-3 items-start">
                            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                            <div className="text-sm">
                                <h4 className="font-semibold text-blue-900">An toàn khi tìm việc</h4>
                                <p className="text-blue-700/80 mt-1">
                                    Jobify không bao giờ yêu cầu ứng viên cung cấp thông tin tài khoản ngân hàng hoặc nạp tiền để ứng tuyển.
                                </p>
                            </div>
                        </div>

                        {/* Recommended Similar Jobs */}
                        <RecommendedJobs jobId={job.id} />
                    </div>
                </div>
            </div>

            {/* Mobile Sticky Action Bar */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 bg-opacity-95 backdrop-blur-sm safe-area-bottom">
                <div className="flex gap-3">
                    <Button
                        variant="outline"
                        size="lg"
                        className="flex-shrink-0"
                        onClick={() => toggleSave()}
                    >
                        <Bookmark className={cn("w-5 h-5", isSaved && "fill-primary text-primary")} />
                    </Button>
                    {isApplied ? (
                        <Button size="lg" disabled className="w-full bg-green-50 text-green-700 border border-green-200">
                            Đã ứng tuyển
                        </Button>
                    ) : (
                        <Button size="lg" className="w-full shadow-lg shadow-primary/20" onClick={() => setIsApplyModalOpen(true)}>
                            Ứng tuyển ngay
                        </Button>
                    )}
                </div>
            </div>

            <ApplyModal
                isOpen={isApplyModalOpen}
                onClose={() => setIsApplyModalOpen(false)}
                jobId={job.id}
                jobTitle={job.title}
            />
        </div>
    );
}

// Helper Component for Overview Cards
function OverviewCard({ icon: Icon, label, value }: { icon: any, label: string, value: string }) {
    return (
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex flex-col items-center text-center gap-2 hover:border-primary/20 transition-colors">
            <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center text-primary">
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{label}</p>
                <p className="font-semibold text-gray-900 mt-0.5 line-clamp-1">{value}</p>
            </div>
        </div>
    );
}

function JobSkeleton() {
    return (
        <div className="space-y-8 animate-pulse">
            <div className="bg-white border rounded-xl p-8 space-y-6">
                <div className="flex gap-6">
                    <Skeleton className="w-24 h-24 rounded-2xl" />
                    <div className="flex-1 space-y-4">
                        <Skeleton className="h-10 w-3/4" />
                        <div className="flex gap-4">
                            <Skeleton className="h-5 w-32" />
                            <Skeleton className="h-5 w-32" />
                        </div>
                        <div className="flex gap-3 pt-2">
                            <Skeleton className="h-8 w-24 rounded-full" />
                            <Skeleton className="h-8 w-24 rounded-full" />
                            <Skeleton className="h-8 w-24 rounded-full" />
                        </div>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Skeleton className="h-24 w-full rounded-xl" />
                    <Skeleton className="h-96 w-full rounded-xl" />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-64 w-full rounded-xl" />
                </div>
            </div>
        </div>
    );
}
