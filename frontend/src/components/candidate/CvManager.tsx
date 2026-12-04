'use client';

import { useState } from 'react';
import { FileText, Trash2, Star, Upload, Loader2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { candidateApi } from '@/lib/api';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Resume } from '@/types';

interface CvManagerProps {
    initialCvs: Resume[];
}

export function CvManager({ initialCvs }: CvManagerProps) {
    const [cvs, setCvs] = useState<Resume[]>(initialCvs);
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/pdf') {
            toast.error('Chỉ chấp nhận file PDF');
            return;
        }

        if (cvs.length >= 3) {
            toast.error('Bạn chỉ được phép tải lên tối đa 3 CV');
            return;
        }

        setUploading(true);
        try {
            const newCv = await candidateApi.uploadCv(file);
            setCvs([newCv, ...cvs]);
            toast.success('Tải lên CV thành công');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Lỗi khi tải lên CV');
        } finally {
            setUploading(false);
            // Reset input
            e.target.value = '';
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Bạn có chắc chắn muốn xóa CV này?')) return;

        try {
            await candidateApi.deleteCv(id);
            setCvs(cvs.filter((cv) => cv.id !== id));
            toast.success('Xóa CV thành công');
        } catch (error: any) {
            toast.error('Lỗi khi xóa CV');
        }
    };

    const handleSetPrimary = async (id: string) => {
        try {
            await candidateApi.setPrimaryCv(id);
            // Update local state
            setCvs(cvs.map(cv => ({
                ...cv,
                isPrimary: cv.id === id
            })));
            toast.success('Đã đặt làm CV chính');
        } catch (error: any) {
            toast.error('Lỗi khi cập nhật CV chính');
        }
    };

    const formatSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Quản lý CV</h3>
                <div>
    <input
        id="cv-upload-input"
        type="file"
        accept="application/pdf"
        onChange={handleUpload}
        className="hidden" 
        disabled={uploading || cvs.length >= 3}
    />
    
    <label
        htmlFor="cv-upload-input"
        className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors",
            uploading || cvs.length >= 3
                ? "bg-muted text-muted-foreground cursor-not-allowed pointer-events-none" // Khóa click khi disabled
                : "bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
        )}
    >
        {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
            <Upload className="h-4 w-4" />
        )}
        Tải lên CV
    </label>
</div>
            </div>

            {cvs.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-muted-foreground/25 rounded-xl">
                    <FileText className="h-10 w-10 mx-auto text-muted-foreground/50" />
                    <p className="mt-2 text-sm text-muted-foreground">Chưa có CV nào được tải lên</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {cvs.map((cv) => (
                        <div
                            key={cv.id}
                            className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-sm transition-shadow"
                        >
                            <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                                <FileText className="h-5 w-5 text-red-500" />
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 w-full">
                                    <p className="font-medium truncate flex-1" title={cv.originalName}>
                                        {cv.originalName}
                                    </p>
                                    {cv.isPrimary && (
                                        <span className="shrink-0 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                                            Chính
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {formatSize(cv.fileSize)} • Đã tải lên {formatDistanceToNow(new Date(cv.createdAt), { addSuffix: true, locale: vi })}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                {!cv.isPrimary && (
                                    <button
                                        onClick={() => handleSetPrimary(cv.id)}
                                        className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                                        title="Đặt làm CV chính"
                                    >
                                        <Star className="h-4 w-4" />
                                    </button>
                                )}
                                <a
                                    href={cv.filePath} // Assuming filePath is a accessible URL or handled via a proxy if private
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                    title="Tải xuống"
                                >
                                    <Download className="h-4 w-4" />
                                </a>
                                <button
                                    onClick={() => handleDelete(cv.id)}
                                    className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                    title="Xóa"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
