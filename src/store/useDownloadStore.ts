import { MMKV } from 'react-native-mmkv';
import { create } from 'zustand';
import { DownloadedVideo, Video } from '../types';

export const storage = new MMKV();

interface DownloadState {
    downloads: DownloadedVideo[];
    // Actions
    addDownload: (video: DownloadedVideo) => void;
    removeDownload: (videoId: string) => void;
    isDownloaded: (videoId: string) => boolean;
    loadDownloads: () => void;
}

/* 
 * We use MMKV to persist the list of downloaded videos (metadata).
 * The actual video files are stored in the filesystem.
 */
export const useDownloadStore = create<DownloadState>((set, get) => ({
    downloads: [],

    loadDownloads: () => {
        const json = storage.getString('downloads');
        if (json) {
            set({ downloads: JSON.parse(json) });
        }
    },

    addDownload: (video: DownloadedVideo) => {
        const current = get().downloads;
        const updated = [video, ...current];
        set({ downloads: updated });
        storage.set('downloads', JSON.stringify(updated));
    },

    removeDownload: (videoId: string) => {
        const current = get().downloads;
        const updated = current.filter(d => d.id !== videoId);
        set({ downloads: updated });
        storage.set('downloads', JSON.stringify(updated));
    },

    isDownloaded: (videoId: string) => {
        return get().downloads.some(d => d.id === videoId);
    }
}));

// Initialize immediately
useDownloadStore.getState().loadDownloads();
