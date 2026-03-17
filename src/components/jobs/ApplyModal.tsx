'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { candidateApi } from '@/lib/api/candidate';
import { applicationsApi } from '@/lib/api/applications';
import apiClient from '@/lib/api/client';
import { toast } from 'sonner';
import { Loader2, FileText, Upload, Download } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/hooks';

interface ApplyModalProps {
    isOpen: boolean;
    onClose: () => void;
    jobId: string;
    jobTitle: string;
    onSuccess?: () => void;
}

export default function ApplyModal({ isOpen, onClose, jobId, jobTitle, onSuccess }: ApplyModalProps) {
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const [selectedCvId, setSelectedCvId] = useState<string>('');
    const [coverLetter, setCoverLetter] = useState('');

    // Fetch candidate's CVs
    const { data: cvs, isLoading: isLoadingCvs } = useQuery({
        queryKey: ['my-cvs'],
        queryFn: candidateApi.getMyCvs,
    });

    // Apply mutation
    const { mutate: apply, isPending: isApplying } = useMutation({
        mutationFn: async () => {
            if (!selectedCvId) throw new Error('Please select a CV');
            if (!user?.email) throw new Error('User email not found');

            return applicationsApi.apply({
                jobId,
                cvId: selectedCvId,
                contactEmail: user.email,
                coverLetter,
            });
        },
        onSuccess: () => {
            toast.success('Application submitted successfully!');
            queryClient.invalidateQueries({ queryKey: ['job-check-applied', jobId] });
            onSuccess?.();
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to submit application');
        },
    });

    const handleSubmit = () => {
        if (!selectedCvId) {
            toast.error('Please select a CV to apply');
            return;
        }
        apply();
    };

    const handleDownload = async (path: string, originalName: string) => {
        try {
            // Step 1: Get signed URL from backend
            const res = await apiClient.get('/files/download', {
                params: { path, expiry: 15 }
            });
            const downloadUrl = res.data.data.downloadUrl;

            // Step 2: Fetch the file as blob to force download
            const fileResponse = await fetch(downloadUrl);
            const blob = await fileResponse.blob();

            // Step 3: Create blob URL and trigger download
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = originalName; // Force download with this filename
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Cleanup blob URL
            window.URL.revokeObjectURL(blobUrl);
        } catch (error) {
            console.error('Failed to download file:', error);
            toast.error('Could not download file');
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>Apply for {jobTitle}</DialogTitle>
                    <DialogDescription>
                        Select a CV and add a cover letter to apply for this position.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    {/* CV Selection */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <Label className="text-base font-medium">Select CV</Label>
                            <Button variant="link" size="sm" asChild>
                                <Link href="/dashboard/profile">
                                    <Upload className="w-4 h-4 mr-2" />
                                    Upload New CV
                                </Link>
                            </Button>
                        </div>

                        {isLoadingCvs ? (
                            <div className="flex justify-center p-4">
                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                            </div>
                        ) : cvs && cvs.length > 0 ? (
                            <RadioGroup value={selectedCvId} onValueChange={setSelectedCvId} className="grid gap-4">
                                {cvs.map((cv) => (
                                    <div
                                        key={cv.id}
                                        className={`flex items-start space-x-3 space-y-0 rounded-md border p-4 hover:bg-accent/50 transition-colors cursor-pointer ${selectedCvId === cv.id ? 'border-primary bg-primary/5' : ''}`}
                                        onClick={() => setSelectedCvId(cv.id)}
                                    >
                                        <RadioGroupItem value={cv.id} id={cv.id} className="mt-1" />
                                        <div className="grid gap-1.5 flex-1">
                                            <Label htmlFor={cv.id} className="font-medium cursor-pointer">
                                                {cv.originalName}
                                            </Label>
                                            <div className="flex items-center text-sm text-muted-foreground gap-4">
                                                <span className="flex items-center">
                                                    <FileText className="w-3 h-3 mr-1" />
                                                    PDF
                                                </span>
                                                {cv.isPrimary && (
                                                    <span className="text-primary text-xs bg-primary/10 px-2 py-0.5 rounded-full">
                                                        Primary
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={(e) => {
                                                e.stopPropagation(); // Prevent card selection when clicking download
                                                handleDownload(cv.filePath, cv.originalName);
                                            }}
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download
                                        </Button>
                                    </div>
                                ))}
                            </RadioGroup>
                        ) : (
                            <div className="text-center p-6 border border-dashed rounded-lg">
                                <p className="text-muted-foreground mb-4">You don't have any CVs yet.</p>
                                <Button asChild>
                                    <Link href="/dashboard/profile">Upload CV Now</Link>
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Cover Letter */}
                    <div className="space-y-2">
                        <Label htmlFor="cover-letter" className="text-base font-medium">
                            Cover Letter <span className="text-muted-foreground font-normal text-sm">(Optional)</span>
                        </Label>
                        <Textarea
                            id="cover-letter"
                            placeholder="Introduce yourself and explain why you're a good fit for this role..."
                            className="min-h-[150px] resize-none"
                            value={coverLetter}
                            onChange={(e) => setCoverLetter(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isApplying}>
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={isApplying || !selectedCvId || (!cvs?.length)}
                    >
                        {isApplying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Submit Application
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
