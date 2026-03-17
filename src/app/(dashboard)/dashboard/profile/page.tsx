'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, User, FileText, Eye, MapPin, Mail, Phone, Calendar, Globe } from 'lucide-react';
import { candidateApi } from '@/lib/api';
import { getLocationLabel } from '@/constants';
import { ProfileForm } from '@/components/candidate/ProfileForm';
import { CvManager } from '@/components/candidate/CvManager';
import { Button } from '@/components/ui/button';
import { AvatarUpload } from '@/components/common/AvatarUpload';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/hooks';

export default function CandidateProfilePage() {
    const { refreshUser } = useAuth();
    const [profile, setProfile] = useState<any>(null);
    const [cvs, setCvs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profileRes, cvsRes] = await Promise.all([
                    candidateApi.getMyProfile(),
                    candidateApi.getMyCvs()
                ]);
                setProfile(profileRes);
                setCvs(cvsRes || []);
            } catch (error) {
                console.error('Failed to fetch profile data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Hồ sơ cá nhân</h1>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* LEFT COLUMN: Identity Card */}
                <div className="md:col-span-4 space-y-6">
                    <div className="bg-card rounded-xl border border-border p-6 shadow-sm sticky top-6">
                        <div className="flex flex-col items-center text-center">
                            <AvatarUpload
                                currentAvatarUrl={profile?.avatarUrl}
                                fullName={profile?.fullName}
                                onUploadSuccess={(newUrl) => {
                                    setProfile((prev: any) => ({ ...prev, avatarUrl: newUrl }));
                                }}
                                refreshUser={refreshUser}
                            />

                            <h2 className="mt-4 font-bold text-xl">{profile?.fullName}</h2>
                            <p className="text-muted-foreground text-sm">{profile?.headline || 'Chưa cập nhật chức danh'}</p>

                            {profile?.userId && (
                                <Link href={`/candidates/${profile.userId}`} target="_blank" className="w-full mt-6">
                                    <Button variant="outline" className="w-full gap-2">
                                        <Eye className="h-4 w-4" />
                                        Xem hồ sơ công khai
                                    </Button>
                                </Link>
                            )}
                        </div>

                        <div className="mt-6 space-y-4 pt-6 border-t border-border">
                            <div className="flex items-center gap-3 text-sm">
                                <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span className="truncate" title={profile?.email}>{profile?.email}</span>
                            </div>

                            {profile?.phoneNumber && (
                                <div className="flex items-center gap-3 text-sm">
                                    <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <span>{profile?.phoneNumber}</span>
                                </div>
                            )}

                            <div className="flex items-center gap-3 text-sm">
                                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                                <span className={!profile?.location ? "text-muted-foreground italic" : ""}>
                                    {profile?.location ? getLocationLabel(profile.location) : 'Chưa cập nhật địa điểm'}
                                </span>
                            </div>

                            {profile?.websiteUrl && (
                                <div className="flex items-center gap-3 text-sm">
                                    <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <a href={profile.websiteUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate">
                                        {profile.websiteUrl}
                                    </a>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 pt-6 border-t border-border">
                            <p className="text-xs font-medium text-muted-foreground mb-3 uppercase tracking-wider">Trạng thái</p>
                            {profile?.availabilityStatus === 'ACTIVELY_LOOKING' && (
                                <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-green-200">Đang tìm việc</Badge>
                            )}
                            {profile?.availabilityStatus === 'OPEN_TO_OFFERS' && (
                                <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200">Mở rộng cơ hội</Badge>
                            )}
                            {profile?.availabilityStatus === 'NOT_LOOKING' && (
                                <Badge variant="secondary">Không tìm việc</Badge>
                            )}
                            {!profile?.availabilityStatus && (
                                <span className="text-sm text-muted-foreground italic">Chưa cập nhật</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Forms */}
                <div className="md:col-span-8 space-y-6">
                    {/* Basic Info */}
                    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
                            <User className="h-5 w-5 text-primary" />
                            <h2 className="font-semibold text-lg">Thông tin cơ bản</h2>
                        </div>
                        <ProfileForm
                            initialData={profile}
                            onUpdateSuccess={(data) => {
                                // Partial update to reflect changes in Sidebar immediately
                                setProfile((prev: any) => ({
                                    ...prev,
                                    headline: data.headline,
                                    location: data.location,
                                    availabilityStatus: data.availabilityStatus
                                }));
                            }}
                        />
                    </div>

                    {/* CV Management */}
                    <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-border">
                            <FileText className="h-5 w-5 text-primary" />
                            <h2 className="font-semibold text-lg">CV của bạn</h2>
                        </div>
                        <CvManager initialCvs={cvs} />
                    </div>
                </div>
            </div>
        </div>
    );
}
