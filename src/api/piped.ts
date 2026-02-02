import axios from 'axios';

const PIPED_INSTANCES = [
    'https://pipedapi.kavin.rocks',
    'https://api.piped.privacy.com.de',
    'https://pipedapi.tokhmi.xyz',
];

// Simple Round-Robin or fallback strategy
let currentInstanceIndex = 0;

export const apiClient = axios.create({
    baseURL: PIPED_INSTANCES[0],
    timeout: 10000,
});

export const rotateInstance = () => {
    currentInstanceIndex = (currentInstanceIndex + 1) % PIPED_INSTANCES.length;
    apiClient.defaults.baseURL = PIPED_INSTANCES[currentInstanceIndex];
    console.log(`Switched to Piped Instance: ${apiClient.defaults.baseURL}`);
};

apiClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        // If we get a network error or 5xx, try rotating
        if (!error.response || error.response.status >= 500) {
            console.warn('Piped Instance Failed, rotating...');
            rotateInstance();
            // Retry the original request with new instance
            const config = error.config;
            config.baseURL = apiClient.defaults.baseURL;
            return axios(config);
        }
        return Promise.reject(error);
    }
);

export const PipedApi = {
    getTrending: async (region = 'US') => {
        const response = await apiClient.get(`/trending?region=${region}`);
        return response.data;
    },
    search: async (query: string, filter = 'all') => {
        const response = await apiClient.get(`/search?q=${encodeURIComponent(query)}&filter=${filter}`);
        return response.data;
    },
    getVideo: async (videoId: string) => {
        const response = await apiClient.get(`/streams/${videoId}`);
        return response.data;
    },
    getComments: async (videoId: string) => {
        const response = await apiClient.get(`/comments/${videoId}`);
        return response.data;
    }
};
