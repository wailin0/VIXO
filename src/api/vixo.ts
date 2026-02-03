import axios from 'axios';

// VIXO API server - use your machine's LAN IP (localhost doesn't work on physical devices)
export const VIXO_API_BASE = 'http://192.168.100.70:3000';

export interface VixoProcessResponse {
    success: boolean;
    videoId: string;
    title: string;
    duration: string;
    thumbnail: string;
    author: string;
    downloadUrl: string;
    downloadWithFormat: string;
    formats: Array<{
        formatId: string;
        quality: string;
        container: string;
        hasVideo: boolean;
        hasAudio: boolean;
    }>;
}

export interface VixoProcessError {
    success: false;
    error: string;
}

const vixoClient = axios.create({
    baseURL: VIXO_API_BASE,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
});

export const VixoApi = {
    /**
     * Process a YouTube URL to get metadata and download link.
     * Token expires in 10 minutes.
     */
    processUrl: async (url: string): Promise<VixoProcessResponse> => {
        const response = await vixoClient.post<VixoProcessResponse | VixoProcessError>('/api/process', {
            url,
        });
        const data = response.data;
        if (!data.success && 'error' in data) {
            throw new Error(data.error);
        }
        return data as VixoProcessResponse;
    },

    /**
     * Get the download URL for a video. Call processUrl first to get the token.
     * Replaces localhost in server response with our API host (for physical devices).
     */
    getDownloadUrl: (processResponse: VixoProcessResponse, format?: string): string => {
        let url = processResponse.downloadUrl;
        // Server may return localhost - replace with our API host for device compatibility
        url = url.replace(/https?:\/\/localhost(:\d+)?/, VIXO_API_BASE.replace(/\/$/, ''));
        url = url.replace(/https?:\/\/127\.0\.0\.1(:\d+)?/, VIXO_API_BASE.replace(/\/$/, ''));
        if (format) url = `${url}?format=${format}`;
        return url;
    },

    /**
     * Health check - verify API is running.
     */
    health: async (): Promise<boolean> => {
        try {
            const res = await vixoClient.get('/api/health');
            return res.data?.status === 'ok';
        } catch {
            return false;
        }
    },
};
