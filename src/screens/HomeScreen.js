import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Pressable, Text, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useTheme } from '../theme';
import { typographyStyles } from '../styles/typography';
import { YOUTUBE_MOBILE_URL } from '../config/constants';
import { extractVideoId } from '../services/pipedApi';
import { startDownloadFromVideoId } from '../services/downloadManager';

export default function HomeScreen() {
  const { theme } = useTheme();
  const typo = typographyStyles(theme);
  const [currentUrl, setCurrentUrl] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const videoId = extractVideoId(currentUrl);

  const onNavigationStateChange = useCallback((navState) => {
    setCurrentUrl(navState?.url || null);
  }, []);

  const onDownload = async () => {
    if (!videoId || downloading) return;
    setDownloading(true);
    try {
      await startDownloadFromVideoId(videoId);
    } catch (err) {
      // Error shown via download manager
    }
    setDownloading(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <WebView
        source={{ uri: YOUTUBE_MOBILE_URL }}
        style={styles.webview}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingEnabled
        scrollEnabled
        onNavigationStateChange={onNavigationStateChange}
      />
      {videoId && (
        <Pressable
          onPress={onDownload}
          disabled={downloading}
          style={({ pressed }) => [
            styles.fab,
            {
              backgroundColor: theme.colors.primary,
              opacity: pressed || downloading ? 0.8 : 1,
            },
          ]}
        >
          {downloading ? (
            <ActivityIndicator size="small" color={theme.colors.surface} />
          ) : (
            <Text style={[typo.bodyMedium, { color: theme.colors.surface }]}>
              Download
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});
