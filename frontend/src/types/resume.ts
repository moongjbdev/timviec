// Resume Types
export interface Resume {
    id: string;
    originalName: string;
    filePath: string;
    fileSize: number;
    contentType: string;
    isPrimary: boolean;
    createdAt: string;
}

export interface UploadResumeRequest {
    title: string;
    file: File;
    isDefault?: boolean;
}
