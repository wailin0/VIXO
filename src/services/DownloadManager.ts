import ReactNativeBlobUtil from 'react-native-blob-util';
import { Platform } from 'react-native';
import { VixoApi } from '../api/vixo';
import type { VixoProcessResponse } from '../api/vixo';
import { useDownloadStore } from '../store/useDownloadStore';
import { Video } from '../types';

// Parse duration string from VIXO (e.g. "1", "3:45", "1:23:45") to seconds
function parseDuration(dur: string): number {
    const parts = dur.split(':').map(Number);
    if (parts.length === 1) return parts[0] || 0;
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
}

// Extract video ID from any YouTube URL format
const YOUTUBE_VIDEO_REGEX =
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

class DownloadManagerService {
    private activeDownloads: Map<string, any> = new Map();

    private extractVideoId(url: string): string | null {
        return YOUTUBE_VIDEO_REGEX.exec(url)?.[1] ?? null;
    }

    /**
     * Download using process data (from format selection modal).
     */
    async downloadWithProcessData(
        processData: VixoProcessResponse,
        formatId: string,
        onProgress?: (percent: number) => void
    ): Promise<string> {
        const downloadUrl = VixoApi.getDownloadUrl(processData, formatId);
        const formatInfo = processData.formats?.find((f) => f.formatId === formatId);
        const container = formatInfo?.container ?? (formatId === 'bestaudio' ? 'm4a' : 'mp4');
        const video: Video = {
            id: processData.videoId,
            title: processData.title,
            thumbnailUrl: processData.thumbnail,
            uploaderName: processData.author,
            views: 0,
            uploadedDate: 'Unknown',
            duration: parseDuration(processData.duration),
        };
        return this.downloadVideo(video, onProgress, downloadUrl, container);
    }

    /**
     * Download by YouTube URL (e.g. from WebView when on video detail page).
     * If formatId provided, uses that format; else defaults to 'best'.
     */
    async downloadByUrl(
        youtubeUrl: string,
        formatId: string = 'best',
        onProgress?: (percent: number) => void
    ): Promise<string> {
        const videoId = this.extractVideoId(youtubeUrl);
        if (!videoId) throw new Error('Invalid YouTube video URL');
        const normalizedUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const processData = await VixoApi.processUrl(normalizedUrl);
        if (!processData.success || !processData.downloadUrl) {
            throw new Error('Failed to get download link from VIXO API');
        }
        return this.downloadWithProcessData(processData, formatId, onProgress);
    }

    async downloadVideo(
        video: Video,
        onProgress?: (percent: number) => void,
        downloadUrlOverride?: string,
        container: string = 'mp4'
    ) {
        try {
            console.log(`Starting download for: ${video.title}`);

            // 1. Get download URL (use override if provided, else fetch from API)
            let downloadUrl = downloadUrlOverride;
            if (!downloadUrl) {
                const processData = await VixoApi.processUrl(`https://www.youtube.com/watch?v=${video.id}`);
                if (!processData.success || !processData.downloadUrl) {
                    throw new Error('Failed to get download link from VIXO API');
                }
                downloadUrl = VixoApi.getDownloadUrl(processData, 'best');
            }

            // 2. Define local file path (extension from container)
            const ext = container === 'webm' ? 'webm' : container === 'm4a' ? 'm4a' : 'mp4';
            const dirs = ReactNativeBlobUtil.fs.dirs;
            const safeTitle = video.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const path = `${dirs.DocumentDir}/${safeTitle}_${video.id}.${ext}`;

            // 3. Download using the token from process response
            const task = ReactNativeBlobUtil.config({
                path,
                fileCache: true,
            }).fetch('GET', downloadUrl);

            this.activeDownloads.set(video.id, task);

            task.progress((received, total) => {
                const r = Number(received) || 0;
                const t = Number(total) || 0;
                let percent: number;
                if (t > 0) {
                    percent = Math.min(99, Math.floor((r / t) * 100));
                } else {
                    // Total unknown (chunked transfer) - estimate from received bytes (~50MB typical)
                    percent = Math.min(95, Math.floor((r / (50 * 1024 * 1024)) * 100));
                }
                if (onProgress) onProgress(percent);
            });

            const res = await task;

            if (onProgress) onProgress(100);
            console.log('Download finished:', res.path());

            // 4. Save to offline store (persisted via MMKV)
            const localFilePath = Platform.OS === 'android' ? `file://${res.path()}` : res.path();
            const respHeader = res.info()?.respHeader;
            const sizeBytes = respHeader ? Number(respHeader['Content-Length'] || 0) : 0;
            useDownloadStore.getState().addDownload({
                ...video,
                localFilePath,
                downloadDate: Date.now(),
                sizeBytes,
            });

            this.activeDownloads.delete(video.id);
            return res.path();
        } catch (error) {
            console.error('Download Failed:', error);
            this.activeDownloads.delete(video.id);
            throw error;
        }
    }

    cancelDownload(videoId: string) {
        const task = this.activeDownloads.get(videoId);
        if (task) {
            task.cancel();
            this.activeDownloads.delete(videoId);
        }
    }
}

export const DownloadManager = new DownloadManagerService();
