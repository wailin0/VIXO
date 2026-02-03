import React, { useEffect, useState, useMemo, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator, Image, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import VideoPlayer from 'react-native-video';
import { usePlayerStore } from '../store/usePlayerStore';
import { useDownloadStore } from '../store/useDownloadStore';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './Text';
import { X, ChevronDown, Play, Pause, PictureInPicture2, Download, SkipForward, SkipBack } from 'lucide-react-native';
import { PipedApi } from '../api/piped';
import { VixoApi } from '../api/vixo';
import { DownloadManager } from '../services/DownloadManager';
import { DownloadFormatModal } from './DownloadFormatModal';
import type { VixoProcessResponse } from '../api/vixo';

const { width } = Dimensions.get('window');

export const GlobalPlayer = () => {
    const { currentVideo, isMinimized, closePlayer, minimizePlayer, expandPlayer, playNext, playPrevious, playWithQueue, queue, queueIndex } = usePlayerStore();
    const { isDownloaded, getDownloadedVideo, downloads } = useDownloadStore();
    const { theme } = useTheme();

    const [streamUrl, setStreamUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [paused, setPaused] = useState(false);
    const pausedRef = useRef(paused);
    pausedRef.current = paused;
    const [isPip, setIsPip] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [formatModalVisible, setFormatModalVisible] = useState(false);
    const [processData, setProcessData] = useState<VixoProcessResponse | null>(null);
    const [loadingFormats, setLoadingFormats] = useState(false);

    useEffect(() => {
        if (!currentVideo) {
            setStreamUrl(null);
            return;
        }
        setStreamUrl(null); // Clear so VideoPlayer remounts with new source
        setPaused(false);   // Auto-play when switching videos
        const fetchStream = async () => {
            setLoading(true);
            try {
                // 1. Prefer local file if already downloaded (offline)
                const downloaded = getDownloadedVideo(currentVideo.id);
                if (downloaded?.localFilePath) {
                    setStreamUrl(downloaded.localFilePath);
                    setLoading(false);
                    return;
                }

                // 2. Check if currentVideo has localFilePath (e.g. from Library)
                if ('localFilePath' in currentVideo && (currentVideo as any).localFilePath) {
                    setStreamUrl((currentVideo as any).localFilePath);
                    setLoading(false);
                    return;
                }

                // 3. Fetch stream URL from Piped API
                const data = await PipedApi.getVideo(currentVideo.id);
                const streams = data.streams || [];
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
    }, [currentVideo, downloads]);

    const handleDownloadPress = async () => {
        if (!currentVideo || isDownloaded(currentVideo.id) || isDownloading) return;
        setFormatModalVisible(true);
        setLoadingFormats(true);
        setProcessData(null);
        try {
            const data = await VixoApi.processUrl(`https://www.youtube.com/watch?v=${currentVideo.id}`);
            if (data.success) setProcessData(data);
            else setFormatModalVisible(false);
        } catch (e) {
            console.error('Failed to load formats', e);
            setFormatModalVisible(false);
            Alert.alert('Error', 'Could not load formats. Make sure the VIXO API is running on your machine.');
        } finally {
            setLoadingFormats(false);
        }
    };

    const handleSelectFormat = async (formatId: string, _container: string) => {
        if (!processData || !currentVideo || isDownloading) return;
        setFormatModalVisible(false);
        setIsDownloading(true);
        setDownloadProgress(0);
        try {
            await DownloadManager.downloadWithProcessData(processData, formatId, (percent) => {
                setDownloadProgress(percent);
            });
            const downloaded = getDownloadedVideo(currentVideo.id);
            if (downloaded?.localFilePath) setStreamUrl(downloaded.localFilePath);
        } catch (e) {
            console.error('Download failed', e);
            Alert.alert('Download Failed', 'Could not download video. Make sure the VIXO API is running on your machine.');
        } finally {
            setIsDownloading(false);
            setDownloadProgress(0);
        }
    };

    const showDownloadButton = currentVideo && !isDownloaded(currentVideo.id) && !isPip;

    const handleVideoEnd = () => {
        setTimeout(() => {
            if (!pausedRef.current && queue.length > 0) {
                playNext();
            }
        }, 150);
    };

    const nextVideos = useMemo(() => {
        if (!currentVideo) return [];
        if (queue.length > 0) {
            return queue.slice(queueIndex + 1);
        }
        return downloads
            .filter((d) => d.id !== currentVideo.id)
            .sort((a, b) => b.downloadDate - a.downloadDate)
            .slice(0, 20);
    }, [currentVideo, queue, queueIndex, downloads]);

    const handlePlayVideo = (video: typeof currentVideo) => {
        if (!video) return;
        const allVideos = queue.length > 0 ? queue : downloads;
        playWithQueue(video, allVideos, false);
    };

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
                {queue.length > 0 && (
                    <>
                        <TouchableOpacity onPress={playPrevious} style={{ padding: 8 }} disabled={queueIndex <= 0}>
                            <SkipBack size={20} color={queueIndex <= 0 ? theme.colors.textSecondary : theme.colors.text} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={playNext} style={{ padding: 8 }}>
                            <SkipForward size={20} color={theme.colors.text} />
                        </TouchableOpacity>
                    </>
                )}
                <TouchableOpacity onPress={() => setPaused(!paused)} style={{ padding: 8 }}>
                    {paused ? <Play size={20} color={theme.colors.text} fill={theme.colors.text} /> : <Pause size={20} color={theme.colors.text} fill={theme.colors.text} />}
                </TouchableOpacity>
                <TouchableOpacity onPress={closePlayer} style={{ padding: 8 }}>
                    <X size={20} color={theme.colors.text} />
                </TouchableOpacity>

                {/* Hidden Video Player to keep audio running */}
                {streamUrl && (
                    <VideoPlayer
                        key={currentVideo.id}
                        source={{
                            uri: streamUrl,
                            metadata: {
                                title: currentVideo.title,
                                artist: currentVideo.uploaderName,
                                imageUri: currentVideo.thumbnailUrl,
                            },
                        }}
                        paused={paused}
                        playInBackground={true}
                        showNotificationControls={true}
                        style={{ width: 0, height: 0 }}
                        onEnd={handleVideoEnd}
                        onPlaybackStateChanged={(e) => setPaused(!e.isPlaying)}
                    />
                )}
            </TouchableOpacity>
        );
    }

    // EXPANDED PLAYER
    return (
        <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>

            {/* Video Surface */}
            <View style={[styles.videoContainer, isPip && styles.videoContainerPip]}>
                {loading ? (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                    </View>
                ) : streamUrl ? (
                    // @ts-ignore: react-native-video types missing pip props
                    <VideoPlayer
                        key={currentVideo.id}
                        source={{
                            uri: streamUrl,
                            metadata: {
                                title: currentVideo.title,
                                artist: currentVideo.uploaderName,
                                imageUri: currentVideo.thumbnailUrl,
                            },
                        }}
                        style={styles.video}
                        resizeMode="contain"
                        controls={true} // Using native controls for MVP
                        paused={paused}
                        playInBackground={true}
                        showNotificationControls={true}
                        onPlaybackStateChanged={(e) => setPaused(!e.isPlaying)}
                        pictureInPicture={isPip}
                        onPictureInPictureStatusChanged={(data) => {
                            setIsPip(data.isActive);
                        }}
                        onRestoreUserInterfaceForPictureInPictureStop={() => {
                            setIsPip(false);
                        }}
                        poster={currentVideo.thumbnailUrl}
                        ignoreSilentSwitch="ignore"
                        onEnd={handleVideoEnd}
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

                        {showDownloadButton && (
                            <TouchableOpacity
                                style={[styles.downloadButton, isDownloading && styles.downloadButtonDisabled]}
                                onPress={handleDownloadPress}
                                disabled={isDownloading}
                            >
                                {isDownloading ? (
                                    <View style={styles.downloadProgressWrap}>
                                        <ActivityIndicator size="small" color="#FFF" />
                                        <Text style={styles.downloadProgressText}>{downloadProgress}%</Text>
                                    </View>
                                ) : (
                                    <Download color="#FFF" size={24} />
                                )}
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>

            {/* Body Info - Hide in PiP */}
            {!isPip && (
                <ScrollView style={styles.bodyScroll} contentContainerStyle={styles.bodyContent} showsVerticalScrollIndicator={false}>
                    {queue.length > 0 && (
                        <View style={[styles.queueControls, { borderBottomColor: theme.colors.border }]}>
                            <TouchableOpacity
                                onPress={playPrevious}
                                disabled={queueIndex <= 0}
                                style={[styles.skipBtn, queueIndex <= 0 && { opacity: 0.4 }]}
                            >
                                <SkipBack size={24} color={theme.colors.text} />
                                <Text variant="caption" color={theme.colors.text}>Previous</Text>
                            </TouchableOpacity>
                            <Text variant="caption" color={theme.colors.textSecondary}>
                                {queueIndex + 1} / {queue.length}
                            </Text>
                            <TouchableOpacity onPress={playNext} style={styles.skipBtn}>
                                <SkipForward size={24} color={theme.colors.text} />
                                <Text variant="caption" color={theme.colors.text}>Next</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                    <Text variant="h3" numberOfLines={2}>{currentVideo.title}</Text>

                    <View style={[styles.channelRow, { borderTopColor: theme.colors.border, borderBottomColor: theme.colors.border, marginTop: 16 }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={[styles.avatar, { backgroundColor: theme.colors.surface }]}>
                                <Text style={{ fontWeight: 'bold' }}>{currentVideo.uploaderName.charAt(0)}</Text>
                            </View>
                            <Text variant="body" style={{ fontWeight: '600', marginLeft: 10 }}>{currentVideo.uploaderName}</Text>
                        </View>
                    </View>

                    {nextVideos.length > 0 && (
                        <View style={styles.upNextSection}>
                            <Text variant="h3" style={styles.upNextTitle}>Up Next</Text>
                            {nextVideos.map((video) => (
                                <TouchableOpacity
                                    key={video.id}
                                    style={[styles.nextVideoCard, { backgroundColor: theme.colors.surface }]}
                                    onPress={() => handlePlayVideo(video)}
                                    activeOpacity={0.7}
                                >
                                    <Image source={{ uri: video.thumbnailUrl }} style={styles.nextVideoThumb} />
                                    <View style={styles.nextVideoInfo}>
                                        <Text variant="body" numberOfLines={2} style={styles.nextVideoTitle}>{video.title}</Text>
                                        <Text variant="caption" color={theme.colors.textSecondary}>{video.uploaderName}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </ScrollView>
            )}

            <DownloadFormatModal
                visible={formatModalVisible}
                onClose={() => setFormatModalVisible(false)}
                processData={processData}
                loading={loadingFormats}
                onSelectFormat={handleSelectFormat}
            />
        </SafeAreaView>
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
    downloadButton: {
        position: 'absolute',
        top: 40,
        right: 56,
        zIndex: 10,
        backgroundColor: 'rgba(0,0,0,0.5)',
        borderRadius: 20,
        padding: 8,
    },
    downloadButtonDisabled: {
        opacity: 0.8,
    },
    downloadProgressWrap: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    downloadProgressText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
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

    queueControls: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 12,
        marginBottom: 12,
        borderBottomWidth: 1,
    },
    skipBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    channelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
    },
    bodyScroll: {
        flex: 1,
    },
    bodyContent: {
        padding: 16,
        paddingBottom: 40,
    },
    upNextSection: {
        marginTop: 24,
    },
    upNextTitle: {
        marginBottom: 12,
    },
    nextVideoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 12,
        marginBottom: 8,
    },
    nextVideoThumb: {
        width: 80,
        height: 45,
        borderRadius: 8,
        backgroundColor: '#333',
    },
    nextVideoInfo: {
        flex: 1,
        marginLeft: 12,
    },
    nextVideoTitle: {
        fontWeight: '600',
        fontSize: 14,
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
    }
});
