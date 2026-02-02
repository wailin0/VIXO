import React, { useRef } from 'react';
import { StyleSheet, ActivityIndicator, View, AppState, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';

// JavaScript to inject into the WebView to enable background playback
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
    
    console.log('Background playback enabled');
})();
true;
`;

export const HomeScreen = () => {
    const { theme } = useTheme();
    const webViewRef = useRef<WebView>(null);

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
                injectedJavaScript={injectedJavaScript}
                onMessage={(event) => {
                    console.log('WebView message:', event.nativeEvent.data);
                }}
                // iOS specific props
                {...(Platform.OS === 'ios' && {
                    allowsBackForwardNavigationGestures: true,
                })}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    loading: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    }
});
