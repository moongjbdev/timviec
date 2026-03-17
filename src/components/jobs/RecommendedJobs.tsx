'use client';

import { useQuery } from '@tanstack/react-query';
import { recommendationsApi, type JobWithMatchScore } from '@/lib/api/recommendations';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, MapPin, DollarSign, Sparkles, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';
import { useAuth } from '@/lib/hooks';

interface RecommendedJobsProps {
    jobId: string;
}

export default function RecommendedJobs({ jobId }: RecommendedJobsProps) {
    const { user } = useAuth();

    const { data: similarJobs, isLoading, error } = useQuery({
        queryKey: ['recommended-jobs', jobId],
        queryFn: () => recommendationsApi.getSimilarJobs(jobId, 5),
        enabled: !!jobId,
        retry: 1,
        staleTime: 5 * 60 * 1000, // 5 phút
        refetchOnWindowFocus: false,
    });

    // Ẩn nếu lỗi hoặc không có data
    if (error || (!isLoading && (!similarJobs || similarJobs.length === 0))) {
        return null;
    }

    return (
        <Card className="border-none shadow-sm ring-1 ring-gray-200 overflow-hidden">
            <CardHeader className="pb-3 px-5 pt-5">
                <CardTitle className="text-base font-bold flex items-center gap-2 text-gray-900">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-primary" />
                    </div>
                    Việc làm tương tự
                </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-3">
                {isLoading ? (
                    <RecommendedJobsSkeleton />
                ) : (
                    similarJobs?.map((item) => (
                        <SimilarJobCard
                            key={item.job.id}
                            item={item}
                            showMatchScore={user?.role === 'CANDIDATE'}
                        />
                    ))
                )}
            </CardContent>
        </Card>
    );
}

function SimilarJobCard({
    item,
    showMatchScore,
}: {
    item: JobWithMatchScore;
    showMatchScore: boolean;
}) {
    const { job, profileMatchScore, matchedSkills } = item;

    const matchColor = profileMatchScore != null
        ? profileMatchScore >= 80
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : profileMatchScore >= 50
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-gray-50 text-gray-600 border-gray-200'
        : '';

    return (
        <Link href={`/jobs/${job.slug || job.id}`} className="block group">
            <div className="p-3 rounded-xl border border-gray-100 hover:border-primary/30 hover:shadow-sm transition-all duration-200 bg-white group-hover:bg-gray-50/50">
                <div className="flex items-start gap-3">
                    {/* Company Logo */}
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 p-1.5 flex items-center justify-center shrink-0">
                        {job.companyLogo ? (
                            <img
                                src={job.companyLogo}
                                alt={job.companyName}
                                className="w-full h-full object-contain"
                            />
                        ) : (
                            <Building2 className="w-5 h-5 text-muted-foreground/30" />
                        )}
                    </div>

                    <div className="flex-1 min-w-0">
                        {/* Title + Match Score */}
                        <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-semibold text-gray-900 line-clamp-1 group-hover:text-primary transition-colors">
                                {job.title}
                            </h4>
                            {showMatchScore && profileMatchScore != null && (
                                <Badge
                                    variant="outline"
                                    className={`text-[10px] px-1.5 py-0 shrink-0 font-bold ${matchColor}`}
                                >
                                    {profileMatchScore}%
                                </Badge>
                            )}
                        </div>

                        {/* Company */}
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                            {job.companyName}
                        </p>

                        {/* Location + Salary */}
                        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                <span className="line-clamp-1">{job.location}</span>
                            </span>
                            {(job.salaryMin || job.salaryMax) && (
                                <span className="flex items-center gap-1">
                                    <DollarSign className="w-3 h-3" />
                                    {job.salaryMin && job.salaryMax
                                        ? `${formatCurrency(job.salaryMin)} - ${formatCurrency(job.salaryMax)}`
                                        : 'Thỏa thuận'}
                                </span>
                            )}
                        </div>

                        {/* Matched Skills */}
                        {showMatchScore && matchedSkills && matchedSkills.length > 0 && (
                            <div className="flex items-center gap-1 mt-1.5">
                                <TrendingUp className="w-3 h-3 text-emerald-600 shrink-0" />
                                <span className="text-[10px] text-emerald-600 font-medium line-clamp-1">
                                    Trùng: {matchedSkills.slice(0, 3).join(', ')}
                                    {matchedSkills.length > 3 && ` +${matchedSkills.length - 3}`}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
}

function RecommendedJobsSkeleton() {
    return (
        <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
                <div key={i} className="p-3 rounded-xl border border-gray-100">
                    <div className="flex items-start gap-3">
                        <Skeleton className="w-10 h-10 rounded-lg" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                            <Skeleton className="h-3 w-2/3" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
