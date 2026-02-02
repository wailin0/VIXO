import React from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './Text';
import { Video } from '../types';

const { width } = Dimensions.get('window');

interface VideoCardProps {
    video: Video;
    onPress: (video: Video) => void;
}

export const VideoCard = ({ video, onPress }: VideoCardProps) => {
    const { theme, isDark } = useTheme();

    // Format Duration (e.g., 125 -> 2:05)
    const formatDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    // Format Views using Intl (e.g., 1200 -> 1.2K)
    const formatViews = (views: number) => {
        if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
        if (views >= 1000) return `${(views / 1000).toFixed(1)}K`;
        return views.toString();
    };

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.container, { backgroundColor: theme.colors.background }]}
            onPress={() => onPress(video)}
        >
            {/* Thumbnail Section */}
            <View style={styles.thumbnailContainer}>
                {/* Placeholder Color until image loads */}
                <View style={[styles.thumbnailPlaceholder, { backgroundColor: theme.colors.surface }]} />
                <Image
                    source={{ uri: video.thumbnailUrl }}
                    style={styles.thumbnail}
                    resizeMode="cover"
                />
                <View style={styles.durationBadge}>
                    <Text variant="caption" style={{ color: '#FFF', fontWeight: 'bold', fontSize: 11 }}>
                        {formatDuration(video.duration)}
                    </Text>
                </View>
            </View>

            {/* Info Section */}
            <View style={styles.infoContainer}>
                <View style={[styles.avatar, { backgroundColor: theme.colors.surface }]}>
                    {/* Fallback for avatar */}
                    {video.uploaderAvatarUrl ? (
                        <Image source={{ uri: video.uploaderAvatarUrl }} style={styles.avatarImage} />
                    ) : (
                        <Text variant="caption" style={{ fontWeight: 'bold' }}>{video.uploaderName.charAt(0)}</Text>
                    )}
                </View>

                <View style={styles.textContainer}>
                    <Text
                        variant="body"
                        style={styles.title}
                        numberOfLines={2}
                    >
                        {video.title}
                    </Text>
                    <Text variant="caption" color={theme.colors.textSecondary}>
                        {video.uploaderName} • {formatViews(video.views)} views • {video.uploadedDate}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
        width: width, // Full width
    },
    thumbnailContainer: {
        height: width * 0.5625, // 16:9 Aspect Ratio
        width: '100%',
        position: 'relative',
    },
    thumbnail: {
        width: '100%',
        height: '100%',
    },
    thumbnailPlaceholder: {
        ...StyleSheet.absoluteFillObject,
    },
    durationBadge: {
        position: 'absolute',
        bottom: 8,
        right: 8,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
    },
    infoContainer: {
        flexDirection: 'row',
        padding: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontWeight: '600',
        marginBottom: 4,
        lineHeight: 20,
    },
});
