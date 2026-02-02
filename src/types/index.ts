export interface Video {
    id: string;
    title: string;
    thumbnailUrl: string;
    uploaderName: string;
    uploaderAvatarUrl?: string;
    views: number;
    uploadedDate: string;
    duration: number;
}

export interface Channel {
    id: string;
    name: string;
    thumbnailUrl: string;
    subscribers: number;
}

export interface DownloadedVideo extends Video {
    localFilePath: string; // file://...
    downloadDate: number; // timestamp
    sizeBytes: number;
}

export type DownloadStatus = 'idle' | 'downloading' | 'completed' | 'error';

export interface ActiveDownload {
    videoId: string;
    progress: number; // 0-100
    status: DownloadStatus;
}
