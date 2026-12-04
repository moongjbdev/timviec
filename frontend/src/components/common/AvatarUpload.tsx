'use client';

import { useState, useRef } from 'react';
import { Camera, Loader2, User } from 'lucide-react';
import { toast } from 'sonner';
import { usersApi } from '@/lib/api/users';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface AvatarUploadProps {
    currentAvatarUrl?: string;
    fullName?: string;
    onUploadSuccess: (newUrl: string) => void;
    refreshUser?: () => Promise<void>; // Optional: refresh global user state
}

export function AvatarUpload({ currentAvatarUrl, fullName, onUploadSuccess, refreshUser }: AvatarUploadProps) {
    const [isUploading, setIsUploading] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl || null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        if (!file.type.startsWith('image/')) {
            toast.error('Vui lòng chọn file ảnh');
            return;
        }

        // Validate file size (e.g., max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            toast.error('Kích thước ảnh không được vượt quá 5MB');
            return;
        }

        // Preview
        const objectUrl = URL.createObjectURL(file);
        setPreviewUrl(objectUrl);

        // Upload
        setIsUploading(true);
        try {
            const res = await usersApi.uploadAvatar(file);
            const newAvatarUrl = res.data.data.avatarUrl;
            toast.success('Cập nhật ảnh đại diện thành công');
            onUploadSuccess(newAvatarUrl);
            // Refresh global user state so avatar updates everywhere
            if (refreshUser) {
                await refreshUser();
            }
        } catch (error) {
            console.error('Upload failed:', error);
            toast.error('Lỗi khi tải ảnh lên');
            // Revert preview
            setPreviewUrl(currentAvatarUrl || null);
        } finally {
            setIsUploading(false);
            // Clear input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="flex flex-col items-center gap-4">
            <div className="relative group">
                <Avatar className="h-24 w-24 border-4 border-background shadow-sm">
                    <AvatarImage src={previewUrl || ''} alt={fullName || 'Avatar'} className="object-cover" />
                    <AvatarFallback className="text-2xl bg-muted">
                        {fullName?.[0]?.toUpperCase() || <User className="h-10 w-10 text-muted-foreground" />}
                    </AvatarFallback>
                </Avatar>

                <button
                    onClick={triggerFileInput}
                    disabled={isUploading}
                    className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-colors disabled:opacity-50"
                    title="Đổi ảnh đại diện"
                >
                    {isUploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Camera className="h-4 w-4" />
                    )}
                </button>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
            />

            <div className="text-center">
                <p className="text-sm font-medium">{fullName}</p>
                <p className="text-xs text-muted-foreground">Nhấn vào icon máy ảnh để thay đổi</p>
            </div>
        </div>
    );
}
