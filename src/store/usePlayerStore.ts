import { create } from 'zustand';
import { Video } from '../types';

function shuffleArray<T>(arr: T[]): T[] {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
}

interface PlayerState {
    currentVideo: Video | null;
    isPlaying: boolean;
    isMinimized: boolean;
    queue: Video[];
    queueIndex: number;

    // Actions
    playVideo: (video: Video) => void;
    playWithQueue: (video: Video, allVideos: Video[], shuffle?: boolean) => void;
    playNext: () => void;
    playPrevious: () => void;
    minimizePlayer: () => void;
    expandPlayer: () => void;
    closePlayer: () => void;
    togglePlay: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
    currentVideo: null,
    isPlaying: false,
    isMinimized: false,
    queue: [],
    queueIndex: -1,

    playVideo: (video: Video) => {
        set({
            currentVideo: video,
            isPlaying: true,
            isMinimized: false,
            queue: [],
            queueIndex: -1,
        });
    },

    playWithQueue: (video: Video, allVideos: Video[], shuffle = false) => {
        if (allVideos.length <= 1) {
            get().playVideo(video);
            return;
        }
        const idx = allVideos.findIndex((v) => v.id === video.id);
        if (idx < 0) {
            get().playVideo(video);
            return;
        }
        let rest: Video[];
        if (shuffle) {
            rest = shuffleArray(allVideos.filter((v) => v.id !== video.id));
        } else {
            rest = allVideos.slice(idx + 1);
        }
        const queue = [video, ...rest];
        set({
            currentVideo: video,
            isPlaying: true,
            isMinimized: false,
            queue,
            queueIndex: 0,
        });
    },

    playNext: () => {
        const { queue, queueIndex } = get();
        const nextIdx = queueIndex + 1;
        if (nextIdx < queue.length) {
            set({
                currentVideo: queue[nextIdx],
                isPlaying: true,
                queueIndex: nextIdx,
            });
        } else {
            set({ currentVideo: null, isPlaying: false, queue: [], queueIndex: -1 });
        }
    },

    playPrevious: () => {
        const { queue, queueIndex } = get();
        if (queueIndex > 0) {
            const prevIdx = queueIndex - 1;
            set({
                currentVideo: queue[prevIdx],
                isPlaying: true,
                queueIndex: prevIdx,
            });
        }
    },

    minimizePlayer: () => set({ isMinimized: true }),
    expandPlayer: () => set({ isMinimized: false }),
    closePlayer: () => set({ currentVideo: null, isPlaying: false, queue: [], queueIndex: -1 }),
    togglePlay: () => set({ isPlaying: !get().isPlaying }),
}));
