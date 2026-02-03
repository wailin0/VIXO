import React, { useRef, useState, useEffect } from 'react';
import {
    StyleSheet,
    ActivityIndicator,
    View,
    AppState,
    Platform,
    TouchableOpacity,
    Alert,
    Dimensions,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import VideoPlayer from 'react-native-video';
import { useTheme } from '../theme/ThemeContext';
import { Download, Check } from 'lucide-react-native';
import { DownloadManager } from '../services/DownloadManager';
import { useDownloadStore } from '../store/useDownloadStore';
import { DownloadFormatModal } from '../components/DownloadFormatModal';
import { Text } from '../components/Text';
import { VixoApi } from '../api/vixo';
import type { VixoProcessResponse } from '../api/vixo';
import type { DownloadedVideo } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const INLINE_VIDEO_HEIGHT = SCREEN_WIDTH * (9 / 13); // 16:9

// Inject to pause all video elements in WebView (stop YouTube from playing)
const PAUSE_WEBVIEW_VIDEOS_JS = `
(function() {
  var videos = document.getElementsByTagName('video');
  for (var i = 0; i < videos.length; i++) {
    videos[i].pause();
  }
})();
true;
`;

// Match all common YouTube video URL formats (video ID is always 11 chars)
const YOUTUBE_VIDEO_REGEX =
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

// Run BEFORE page loads - intercept SPA navigation (YouTube uses pushState)
const injectedJavaScriptBeforeContentLoaded = `
(function() {
    var _pushState = history.pushState;
    var _replaceState = history.replaceState;
    function sendUrl() {
        try {
            if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'youtubeUrl', url: window.location.href }));
            }
        } catch (e) {}
    }
    history.pushState = function() { _pushState.apply(this, arguments); sendUrl(); };
    history.replaceState = function() { _replaceState.apply(this, arguments); sendUrl(); };
    window.addEventListener('popstate', sendUrl);
})();
true;
`;

// Run AFTER page loads - background playback + send initial URL
const injectedJavaScript = `
(function() {
    // Override document.hidden to prevent YouTube from pausing
    Object.defineProperty(document, 'hidden', {
        get: function() { return false; }
    });
    
    // Override visibilityState
    Object.defineProperty(document, 'visibilityState', {
        get: function() { return 'visible'; }
    });
    
    // Prevent visibility change events
    document.addEventListener('visibilitychange', function(e) {
        e.stopImmediatePropagation();
    }, true);
    
    // Enable Picture-in-Picture if available
    if (document.pictureInPictureEnabled) {
        const videos = document.getElementsByTagName('video');
        for (let video of videos) {
            video.addEventListener('loadedmetadata', function() {
                if (this.readyState >= 2) {
                    this.setAttribute('playsinline', 'true');
                    this.setAttribute('webkit-playsinline', 'true');
                }
            });
        }
    }
    
    // Keep audio context active
    window.addEventListener('blur', function(e) {
        e.stopImmediatePropagation();
    }, true);
    
    // Send current URL to React Native
    function sendUrl() {
        try {
            if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'youtubeUrl', url: window.location.href }));
            }
        } catch (e) {}
    }
    sendUrl();
    // Fallback: poll URL every 1.5s (YouTube SPA may not fire history events)
    setInterval(sendUrl, 1500);
    
    console.log('Background playback enabled');
})();
true;
`;

export const HomeScreen = () => {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();
    const webViewRef = useRef<WebView>(null);
    const lastOfflineVideoIdRef = useRef<string | null>(null);
    const [currentVideoUrl, setCurrentVideoUrl] = useState<string | null>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [downloadProgress, setDownloadProgress] = useState(0);
    const [formatModalVisible, setFormatModalVisible] = useState(false);
    const [processData, setProcessData] = useState<VixoProcessResponse | null>(null);
    const [loadingFormats, setLoadingFormats] = useState(false);
    const { isDownloaded, getDownloadedVideo } = useDownloadStore();
    const [inlinePlayerVideo, setInlinePlayerVideo] = useState<DownloadedVideo | null>(null);

    const videoId = currentVideoUrl ? YOUTUBE_VIDEO_REGEX.exec(currentVideoUrl)?.[1] : null;

    // When user navigates to a downloaded video, show our player over YouTube (don't open GlobalPlayer)
    useEffect(() => {
        if (!videoId) {
            lastOfflineVideoIdRef.current = null;
            setInlinePlayerVideo(null);
            return;
        }
        if (!isDownloaded(videoId)) {
            lastOfflineVideoIdRef.current = null;
            setInlinePlayerVideo(null);
            return;
        }
        if (lastOfflineVideoIdRef.current === videoId) return;
        lastOfflineVideoIdRef.current = videoId;

        const downloaded = getDownloadedVideo(videoId);
        if (downloaded) {
            setInlinePlayerVideo(downloaded);
            webViewRef.current?.injectJavaScript(PAUSE_WEBVIEW_VIDEOS_JS);
        }
    }, [videoId, isDownloaded, getDownloadedVideo]);

    // Keep pausing WebView videos while on a downloaded video page (video may load late)
    useEffect(() => {
        if (!videoId || !isDownloaded(videoId)) return;
        const id = setInterval(() => {
            webViewRef.current?.injectJavaScript(PAUSE_WEBVIEW_VIDEOS_JS);
        }, 800);
        const stop = setTimeout(() => clearInterval(id), 10000);
        return () => {
            clearInterval(id);
            clearTimeout(stop);
        };
    }, [videoId, isDownloaded]);
    const showDownloadButton = videoId && !isDownloaded(videoId) && !isDownloading;

    const handleDownloadPress = async () => {
        if (!currentVideoUrl || isDownloading) return;
        const videoId = YOUTUBE_VIDEO_REGEX.exec(currentVideoUrl)?.[1];
        if (!videoId) return;
        setFormatModalVisible(true);
        setLoadingFormats(true);
        setProcessData(null);
        try {
            const normalizedUrl = `https://www.youtube.com/watch?v=${videoId}`;
            const data = await VixoApi.processUrl(normalizedUrl);
            if (data.success) setProcessData(data);
            else setFormatModalVisible(false);
        } catch (e) {
            console.error('Failed to load formats', e);
            setFormatModalVisible(false);
            Alert.alert(
                'Error',
                'Could not load formats. Make sure the VIXO API is running on your machine.'
            );
        } finally {
            setLoadingFormats(false);
        }
    };

    const handleSelectFormat = async (formatId: string, _container: string) => {
        if (!processData || isDownloading) return;
        setFormatModalVisible(false);
        setIsDownloading(true);
        setDownloadProgress(0);
        try {
            await DownloadManager.downloadWithProcessData(processData, formatId, (percent) => {
                setDownloadProgress(percent);
            });
            Alert.alert('Downloaded', 'Video saved to your library.');
        } catch (e) {
            console.error('Download failed', e);
            Alert.alert(
                'Download Failed',
                'Could not download video. Make sure the VIXO API is running on your machine.'
            );
        } finally {
            setIsDownloading(false);
            setDownloadProgress(0);
        }
    };

    const updateVideoUrl = (url: string) => {
        const match = YOUTUBE_VIDEO_REGEX.exec(url);
        setCurrentVideoUrl(match ? url : null);
    };

    const handleNavigationStateChange = (navState: { url?: string }) => {
        updateVideoUrl(navState?.url || '');
    };

    const handleWebViewMessage = (event: { nativeEvent: { data?: string } }) => {
        try {
            const data = JSON.parse(event.nativeEvent.data || '{}');
            if (data.type === 'youtubeUrl' && data.url) {
                updateVideoUrl(data.url);
            }
        } catch {
            // Ignore non-JSON messages
        }
    };

    // Handle app state changes
    React.useEffect(() => {
        const subscription = AppState.addEventListener('change', (nextAppState) => {
            if (nextAppState === 'background' || nextAppState === 'inactive') {
                // Re-inject script when app goes to background
                webViewRef.current?.injectJavaScript(injectedJavaScript);
            }
        });

        return () => {
            subscription.remove();
        };
    }, []);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
            {/* Inline player overlay - sits over YouTube player area when video is downloaded */}
            {inlinePlayerVideo && (
                <View
                    style={[
                        styles.inlinePlayerOverlay,
                        {
                            paddingTop: insets.top + 8 + 50,
                            height: INLINE_VIDEO_HEIGHT + insets.top + 8,
                        },
                    ]}
                >
                    <VideoPlayer
                        key={inlinePlayerVideo.id}
                        source={{
                            uri: inlinePlayerVideo.localFilePath,
                            metadata: {
                                title: inlinePlayerVideo.title,
                                artist: inlinePlayerVideo.uploaderName,
                                imageUri: inlinePlayerVideo.thumbnailUrl,
                            },
                        }}
                        style={styles.inlineVideo}
                        resizeMode="contain"
                        controls={true}
                        paused={false}
                        allowsFullscreen={true}
                        poster={inlinePlayerVideo.thumbnailUrl}
                        ignoreSilentSwitch="ignore"
                    />
                </View>
            )}
            <WebView
                ref={webViewRef}
                source={{ uri: 'https://m.youtube.com' }}
                style={{ flex: 1, backgroundColor: theme.colors.background }}
                startInLoadingState
                renderLoading={() => (
                    <View style={[styles.loading, { backgroundColor: theme.colors.background }]}>
                        <ActivityIndicator size="large" color={theme.colors.primary} />
                    </View>
                )}
                allowsInlineMediaPlayback={true}
                allowsPictureInPictureMediaPlayback={true}
                mediaPlaybackRequiresUserAction={false}
                javaScriptEnabled={true}
                domStorageEnabled={true}
                injectedJavaScriptBeforeContentLoaded={injectedJavaScriptBeforeContentLoaded}
                injectedJavaScript={injectedJavaScript}
                onNavigationStateChange={handleNavigationStateChange}
                onMessage={handleWebViewMessage}
                // iOS specific props
                {...(Platform.OS === 'ios' && {
                    allowsBackForwardNavigationGestures: true,
                })}
            />
            {/* Floating Download Button - appears when on video detail page */}
            {showDownloadButton && (
                <TouchableOpacity
                    style={[styles.downloadFab, { backgroundColor: theme.colors.primary }]}
                    onPress={handleDownloadPress}
                    activeOpacity={0.8}
                >
                    <Download size={24} color="#FFF" />
                </TouchableOpacity>
            )}
            <DownloadFormatModal
                visible={formatModalVisible}
                onClose={() => setFormatModalVisible(false)}
                processData={processData}
                loading={loadingFormats}
                onSelectFormat={handleSelectFormat}
            />
            {videoId && isDownloaded(videoId) && !isDownloading && (
                <View style={[styles.downloadFab, styles.downloadedBadge, { backgroundColor: theme.colors.surface }]}>
                    <Check size={24} color={theme.colors.primary} />
                </View>
            )}
            {isDownloading && (
                <View style={[styles.downloadFab, styles.downloadingBadge, { backgroundColor: theme.colors.surface }]}>
                    <Text variant="body" style={{ fontWeight: '700', fontSize: 14 }} color={theme.colors.primary}>
                        {downloadProgress}%
                    </Text>
                </View>
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    inlinePlayerOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        backgroundColor: '#000',
    },
    inlineVideo: {
        width: '100%',
        height: '100%',
    },
    loading: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    downloadFab: {
        position: 'absolute',
        bottom: 100,
        right: 100,
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 8,
    },
    downloadedBadge: {
        borderWidth: 2,
        borderColor: 'rgba(255,59,48,0.5)',
    },
    downloadingBadge: {},
});
