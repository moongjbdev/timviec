'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
    Loader2,
    MapPin,
    Briefcase,
    Mail,
    Phone,
    Globe,
    Linkedin,
    Github,
    Award,
    User,
    Calendar
} from 'lucide-react';
import { candidateApi } from '@/lib/api';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function PublicCandidateProfilePage() {
    const params = useParams();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (params?.id) {
            fetchProfile(params.id as string);
        }
    }, [params?.id]);

    const fetchProfile = async (id: string) => {
        try {
            const profileData = await candidateApi.getPublicProfile(id);
            setProfile(profileData);
        } catch (err) {
            setError('Không tìm thấy ứng viên hoặc hồ sơ không công khai');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="container mx-auto px-4 py-20 text-center">
                <div className="bg-muted/30 rounded-full h-20 w-20 flex items-center justify-center mx-auto mb-6">
                    <User className="h-10 w-10 text-muted-foreground" />
                </div>
                <h1 className="text-2xl font-bold mb-2">Đã có lỗi xảy ra</h1>
                <p className="text-muted-foreground mb-6">{error || 'Không tìm thấy hồ sơ'}</p>
                <Link href="/">
                    <Button>Về trang chủ</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-muted/10 min-h-screen py-10">
            <div className="container mx-auto px-4 max-w-4xl space-y-8">

                {/* Header Card */}
                <div className="bg-background rounded-xl border border-border p-6 md:p-8 shadow-sm relative overflow-hidden">
                    {/* Banner Background */}
                    <div className="absolute top-0 left-0 w-full h-32 z-0 overflow-hidden">
                        {/* Base Blurred Image */}
                        <div
                            className="absolute inset-0 bg-cover bg-center blur-xl scale-110 opacity-60 transition-transform duration-700 hover:scale-125"
                            style={{ backgroundImage: `url(${profile.avatarUrl || 'https://github.com/shadcn.png'})` }}
                        />

                        {/* Dot Pattern Overlay */}
                        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]" />

                        {/* Primary Color Tint to branded look */}
                        <div className="absolute inset-0 bg-primary/20 mix-blend-overlay" />

                        {/* Gradient overlay to ensure text contrast if needed */}
                        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row gap-6 items-start md:items-end pt-12">
                        <Avatar className="h-32 w-32 border-[4px] border-background shadow-lg rounded-2xl bg-background shrink-0">
                            <AvatarImage src={profile.avatarUrl} alt={profile.fullName} className="object-cover" />
                            <AvatarFallback className="text-4xl rounded-2xl">
                                {profile.fullName?.[0]?.toUpperCase()}
                            </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 space-y-2 mb-2">
                            <h1 className="text-3xl font-bold">{profile.fullName}</h1>
                            {profile.headline && (
                                <p className="text-xl text-primary font-medium">{profile.headline}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-muted-foreground text-sm mt-2">
                                {profile.location && (
                                    <div className="flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4" />
                                        {profile.location}
                                    </div>
                                )}
                                {profile.yearsOfExperience !== undefined && (
                                    <div className="flex items-center gap-1.5">
                                        <Briefcase className="h-4 w-4" />
                                        {profile.yearsOfExperience} năm kinh nghiệm
                                    </div>
                                )}
                                {profile.availabilityStatus && (
                                    <Badge variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 border-0">
                                        {profile.availabilityStatus === 'ACTIVELY_LOOKING' && 'Đang tìm việc'}
                                        {profile.availabilityStatus === 'OPEN_TO_OFFERS' && 'Mở rộng cơ hội'}
                                        {profile.availabilityStatus === 'NOT_LOOKING' && 'Không tìm việc'}
                                        {!['ACTIVELY_LOOKING', 'OPEN_TO_OFFERS', 'NOT_LOOKING'].includes(profile.availabilityStatus) && profile.availabilityStatus}
                                    </Badge>
                                )}
                            </div>
                        </div>

                        {/* Social Links */}
                        <div className="flex gap-2">
                            {profile.linkedinUrl && (
                                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">
                                    <Button variant="outline" size="icon" className="rounded-full">
                                        <Linkedin className="h-4 w-4" />
                                    </Button>
                                </a>
                            )}
                            {profile.githubUrl && (
                                <a href={profile.githubUrl} target="_blank" rel="noreferrer">
                                    <Button variant="outline" size="icon" className="rounded-full">
                                        <Github className="h-4 w-4" />
                                    </Button>
                                </a>
                            )}
                            {profile.portfolioUrl && (
                                <a href={profile.portfolioUrl} target="_blank" rel="noreferrer">
                                    <Button variant="outline" size="icon" className="rounded-full">
                                        <Globe className="h-4 w-4" />
                                    </Button>
                                </a>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {/* Left Column (Main Info) */}
                    <div className="md:col-span-2 space-y-8">
                        {/* Bio */}
                        {profile.bio && (
                            <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
                                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                    <User className="h-5 w-5 text-primary" />
                                    Giới thiệu
                                </h2>
                                <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
                                    {profile.bio}
                                </p>
                            </div>
                        )}

                        {/* Experience (Placeholder if not in API yet, but logic ready) */}
                        {/* {profile.experiences?.length > 0 && (...)} */}
                    </div>

                    {/* Right Column (Sidebar) */}
                    <div className="space-y-6">
                        {/* Contact Info */}
                        <div className="bg-background rounded-xl border border-border p-6 shadow-sm space-y-4">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <User className="h-5 w-5 text-primary" />
                                Liên hệ
                            </h2>
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                        <Mail className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-muted-foreground text-xs">Email</p>
                                        <p className="font-medium truncate" title={profile.email}>
                                            {profile.email || 'Chưa cập nhật'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 text-sm">
                                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                        <Phone className="h-4 w-4 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-muted-foreground text-xs">Điện thoại</p>
                                        <p className="font-medium">
                                            {profile.phone || 'Chưa cập nhật'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Skills */}
                        {profile.skills?.length > 0 && (
                            <div className="bg-background rounded-xl border border-border p-6 shadow-sm">
                                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                    <Award className="h-5 w-5 text-primary" />
                                    Kỹ năng
                                </h2>
                                <div className="flex flex-wrap gap-2">
                                    {profile.skills.map((s: any) => (
                                        <Badge key={s.skill?.id || s.id} variant="secondary">
                                            {s.skill?.name || s.name}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
