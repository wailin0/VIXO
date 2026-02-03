import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DownloadedVideo } from '../types';

// react-native-mmkv V4 uses createMMKV() instead of new MMKV()
// See: https://github.com/mrousavy/react-native-mmkv
const inMemoryStore: Record<string, string> = {};

export const storage = (() => {
    try {
        const { createMMKV } = require('react-native-mmkv');
        return createMMKV();
    } catch (e) {
        console.error("Failed to initialize MMKV. Using in-memory fallback.", e);
        return {
            set: (key: string, value: string) => { inMemoryStore[key] = value; },
            getString: (key: string) => inMemoryStore[key] ?? undefined,
            remove: () => false,
        };
    }
})();

// Create a storage adapter for Zustand persist
const zustandStorage = {
    setItem: (name: string, value: string) => {
        storage.set(name, value);
    },
    getItem: (name: string) => {
        const value = storage.getString(name);
        return value ?? null;
    },
    removeItem: (name: string) => {
        if (typeof storage.remove === 'function') {
            storage.remove(name);
        }
    },
};

interface DownloadState {
    downloads: DownloadedVideo[];
    addDownload: (video: DownloadedVideo) => void;
    removeDownload: (videoId: string) => void;
    isDownloaded: (videoId: string) => boolean;
    getDownloadedVideo: (videoId: string) => DownloadedVideo | undefined;
}

export const useDownloadStore = create<DownloadState>()(
    persist(
        (set, get) => ({
            downloads: [],

            addDownload: (video: DownloadedVideo) => {
                const current = get().downloads;
                // Avoid duplicates
                if (current.some(d => d.id === video.id)) return;
                set({ downloads: [video, ...current] });
            },

            removeDownload: (videoId: string) => {
                set({
                    downloads: get().downloads.filter(d => d.id !== videoId)
                });
            },

            isDownloaded: (videoId: string) => {
                return get().downloads.some(d => d.id === videoId);
            },

            getDownloadedVideo: (videoId: string) => {
                return get().downloads.find(d => d.id === videoId);
            }
        }),
        {
            name: 'download-storage',
            storage: createJSONStorage(() => zustandStorage),
        }
    )
);
