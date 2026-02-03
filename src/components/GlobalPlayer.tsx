import React, { useEffect, useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator, Image, Platform } from 'react-native';
import VideoPlayer from 'react-native-video';
import { usePlayerStore } from '../store/usePlayerStore';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './Text';
import { X, ChevronDown, Play, Pause, Maximize2, PictureInPicture2 } from 'lucide-react-native';
import { PipedApi } from '../api/piped';
import ReactNativeBlobUtil from 'react-native-blob-util';

const { width, height } = Dimensions.get('window');

export const GlobalPlayer = () => {
    const { currentVideo, isMinimized, closePlayer, minimizePlayer, expandPlayer } = usePlayerStore();
    const { theme } = useTheme();

    const [streamUrl, setStreamUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [paused, setPaused] = useState(false);
    const [isPip, setIsPip] = useState(false);

    useEffect(() => {
        const fetchStream = async () => {
            if (!currentVideo) return;
            setLoading(true);

            // Check for local file first (Offline Mode)
            // We assume video object might have `localFilePath` if coming from downloads,
            // but if coming from Feed, we check if it exists in downloads store? 
            // For simplicity, let's assume `currentVideo` might be a `DownloadedVideo`.
            // Or we check ID. 
            // For this MVP, we fetch Stream URL from API.

            try {
                if ('localFilePath' in currentVideo && (currentVideo as any).localFilePath) {
                    setStreamUrl((currentVideo as any).localFilePath);
                    setLoading(false);
                    return;
                }

                // Fetch from API
                const data = await PipedApi.getVideo(currentVideo.id);
                const streams = data.streams || [];
                // Get generic progressive mp4
                const activeStream = streams.find((s: any) => s.format === 'MPEG-4') || streams[0];

                if (activeStream) {
                    setStreamUrl(activeStream.url);
                } else {
                    console.error('No stream found');
                }
            } catch (e) {
                console.error('Error fetching stream', e);
            } finally {
                setLoading(false);
            }
        };

        fetchStream();
    }, [currentVideo]);

    if (!currentVideo) return null;

    if (isMinimized && !isPip) {
        // MINI PLAYER
        return (
            <TouchableOpacity
                style={[styles.miniPlayer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                onPress={expandPlayer}
                activeOpacity={0.9}
            >
                <Image source={{ uri: currentVideo.thumbnailUrl }} style={styles.miniThumb} />
                <View style={styles.miniInfo}>
                    <Text variant="body" numberOfLines={1} style={{ fontSize: 14, fontWeight: '600' }}>
                        {currentVideo.title}
                    </Text>
                    <Text variant="caption">{currentVideo.uploaderName}</Text>
                </View>
                <TouchableOpacity onPress={() => setPaused(!paused)} style={{ padding: 8 }}>
                    {paused ? <Play size={20} color={theme.colors.text} fill={theme.colors.text} /> : <Pause size={20} color={theme.colors.text} fill={theme.colors.text} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={closePlayer} style={{ padding: 8 }}>
                    <X size={20} color={theme.colors.text} />
                </TouchableOpacity>

                {/* Hidden Video Player to keep audio running */}
                {streamUrl && (
                    <VideoPlayer
                        source={{ uri: streamUrl }}
                        paused={paused}
                        playInBackground={true}
                        style={{ width: 0, height: 0 }}
                    />
                )}
            </TouchableOpacity>
        );
    }

    // EXPANDED PLAYER
    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>

            {/* Video Surface */}
            <View style={[styles.videoContainer, isPip && styles.videoContainerPip]}>
                {loading ? (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                    </View>
                ) : streamUrl ? (
                    // @ts-ignore: react-native-video types missing pip props
                    <VideoPlayer
                        source={{ uri: streamUrl }}
                        style={styles.video}
                        resizeMode="contain"
                        controls={true} // Using native controls for MVP
                        paused={paused}
                        playInBackground={true}
                        pictureInPicture={isPip}
                        onPictureInPictureStatusChanged={(data) => {
                            setIsPip(data.isActive);
                        }}
                        onRestoreUserInterfaceForPictureInPictureStop={() => {
                            setIsPip(false);
                        }}
                        poster={currentVideo.thumbnailUrl}
                        ignoreSilentSwitch="ignore"
                    />
                ) : null}

                {/* Custom Overlay (Back Button) - Hide in PiP */}
                {!isPip && (
                    <>
                        <TouchableOpacity style={styles.backButton} onPress={minimizePlayer}>
                            <ChevronDown color="#FFF" size={32} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.pipButton}
                            onPress={() => setIsPip(true)}
                        >
                            <PictureInPicture2 color="#FFF" size={24} />
                        </TouchableOpacity>
                    </>
                )}
            </View>

            {/* Body Info - Hide in PiP */}
            {!isPip && (
                <View style={{ padding: 16 }}>
                    <Text variant="h3" numberOfLines={2}>{currentVideo.title}</Text>
                    <Text variant="caption" color={theme.colors.textSecondary} style={{ marginTop: 8 }}>
                        {currentVideo.views} views • {currentVideo.uploadedDate}
                    </Text>

                    <View style={[styles.channelRow, { borderTopColor: theme.colors.border, borderBottomColor: theme.colors.border, marginTop: 16 }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={[styles.avatar, { backgroundColor: theme.colors.surface }]}>
                                <Text style={{ fontWeight: 'bold' }}>{currentVideo.uploaderName.charAt(0)}</Text>
                            </View>
                            <Text variant="body" style={{ fontWeight: '600', marginLeft: 10 }}>{currentVideo.uploaderName}</Text>
                        </View>
                        <TouchableOpacity style={{ backgroundColor: theme.colors.text, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20 }}>
                            <Text style={{ color: theme.colors.background, fontWeight: '600' }}>Subscribe</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000, // Top of everything
    },
    videoContainer: {
        width: '100%',
        height: width * 0.5625, // 16:9
        backgroundColor: '#000',
        position: 'relative',
    },
    videoContainerPip: {
        width: '100%',
        height: '100%', // Fill the PiP window
    },
    video: {
        width: '100%',
        height: '100%',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButton: {
        position: 'absolute',
        top: 40,
        left: 16,
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        padding: 4,
    },
    pipButton: {
        position: 'absolute',
        top: 40,
        right: 16,
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        padding: 8,
    },

    // Mini Player
    miniPlayer: {
        position: 'absolute',
        bottom: 80, // Above Tabs
        left: 8,
        right: 8,
        height: 60,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        borderWidth: 1,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
        zIndex: 900,
    },
    miniThumb: {
        width: 44,
        height: 44,
        borderRadius: 8,
        backgroundColor: '#333',
    },
    miniInfo: {
        flex: 1,
        marginLeft: 10,
        justifyContent: 'center',
    },

    channelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    }
});
