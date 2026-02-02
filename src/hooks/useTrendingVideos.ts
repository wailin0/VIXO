import { useQuery } from '@tanstack/react-query';
import { PipedApi } from '../api/piped';
import { Video } from '../types';

export const useTrendingVideos = (region: string = 'US') => {
    return useQuery({
        queryKey: ['trending', region],
        queryFn: async () => {
            const data = await PipedApi.getTrending(region);
            // Transform Piped API response to our Video interface
            // Piped returns generic objects, we need to map them safely
            return data.map((item: any) => ({
                id: item.url.split('/watch?v=')[1], // Extract ID from URL
                title: item.title,
                thumbnailUrl: item.thumbnail,
                uploaderName: item.uploaderName,
                uploaderAvatarUrl: item.uploaderAvatar,
                views: item.views,
                uploadedDate: item.uploadedDate || 'Recently',
                duration: item.duration,
            } as Video));
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
    });
};
