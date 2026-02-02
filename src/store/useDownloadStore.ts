import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DownloadedVideo } from '../types';
import type { MMKV } from 'react-native-mmkv'; // Type-only import is safe

// Safely initialize MMKV
export const storage = (() => {
    try {
        // Use require to prevent crash if module is missing/broken
        const { MMKV } = require('react-native-mmkv');
        if (!MMKV) throw new Error("MMKV class not found in export");
        return new MMKV();
    } catch (e) {
        console.error("Failed to initialize MMKV. Using mock storage.", e);
        return {
            getString: () => null,
            set: () => { },
            delete: () => { },
            rec: () => { }, // Adding potential missing methods to be safe
        } as unknown as MMKV;
    }
})();

// Create a storage adapter for Zustand
const zustandStorage = {
    setItem: (name: string, value: string) => {
        return storage.set(name, value);
    },
    getItem: (name: string) => {
        const value = storage.getString(name);
        return value ?? null;
    },
    removeItem: (name: string) => {
        return storage.delete(name);
    },
};

interface DownloadState {
    downloads: DownloadedVideo[];
    addDownload: (video: DownloadedVideo) => void;
    removeDownload: (videoId: string) => void;
    isDownloaded: (videoId: string) => boolean;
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
            }
        }),
        {
            name: 'download-storage',
            storage: createJSONStorage(() => zustandStorage),
        }
    )
);
