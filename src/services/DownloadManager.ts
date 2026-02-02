import ReactNativeBlobUtil from 'react-native-blob-util';
import { Platform } from 'react-native';
import { PipedApi } from '../api/piped';
import { useDownloadStore } from '../store/useDownloadStore';
import { Video } from '../types';

class DownloadManagerService {
    private activeDownloads: Map<string, any> = new Map();

    async downloadVideo(video: Video, onProgress?: (percent: number) => void) {
        try {
            console.log(`Starting download for: ${video.title}`);

            // 1. Fetch Stream Info from API
            const meta = await PipedApi.getVideo(video.id);

            // 2. Select Best Quality MP4 (Video+Audio combined)
            // We look for 'streams' which are progressive mp4s usually.
            const streams = meta.audioStreams.concat(meta.videoStreams).length > 0 ? meta.streams : [];

            // Sort by quality (height) descending
            const bestStream = streams.sort((a: any, b: any) => (b.height || 0) - (a.height || 0))[0];

            if (!bestStream) {
                throw new Error('No suitable download stream found');
            }

            console.log(`Selected stream quality: ${bestStream.quality || 'unknown'}`);

            // 3. Define Path
            const dirs = ReactNativeBlobUtil.fs.dirs;
            const extension = bestStream.format === 'WEBM' ? 'webm' : 'mp4';
            // Clean filename
            const safeTitle = video.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
            const path = `${dirs.DocumentDir}/${safeTitle}_${video.id}.${extension}`;

            // 4. Start Download
            const task = ReactNativeBlobUtil.config({
                path: path,
                fileCache: true,
            }).fetch('GET', bestStream.url);

            this.activeDownloads.set(video.id, task);

            task.progress((received, total) => {
                const percent = Math.floor((Number(received) / Number(total)) * 100);
                if (onProgress) onProgress(percent);
            });

            const res = await task;

            console.log('Download finished:', res.path());

            // 5. Save Metadata to Store
            useDownloadStore.getState().addDownload({
                ...video,
                localFilePath: Platform.OS === 'android' ? `file://${res.path()}` : res.path(),
                downloadDate: Date.now(),
                sizeBytes: Number(res.info().respHeader['Content-Length'] || 0),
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
