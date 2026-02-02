import { create } from 'zustand';
import { Video } from '../types';

interface PlayerState {
    currentVideo: Video | null;
    isPlaying: boolean;
    isMinimized: boolean;

    // Actions
    playVideo: (video: Video) => void;
    minimizePlayer: () => void;
    expandPlayer: () => void;
    closePlayer: () => void;
    togglePlay: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
    currentVideo: null,
    isPlaying: false,
    isMinimized: false,

    playVideo: (video: Video) => {
        set({
            currentVideo: video,
            isPlaying: true,
            isMinimized: false // Auto expand on new video
        });
    },

    minimizePlayer: () => set({ isMinimized: true }),
    expandPlayer: () => set({ isMinimized: false }),
    closePlayer: () => set({ currentVideo: null, isPlaying: false }),
    togglePlay: () => set({ isPlaying: !get().isPlaying }),
}));
