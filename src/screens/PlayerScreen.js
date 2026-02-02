import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useTheme } from '../theme';
import { commonStyles } from '../styles/common';
import { typographyStyles } from '../styles/typography';
import { SAMPLE_VIDEO_URL } from '../config/constants';

const initialSource = (localUri) => localUri || SAMPLE_VIDEO_URL;

export default function PlayerScreen({ route }) {
  const localUri = route?.params?.localUri ?? null;
  const playTitle = route?.params?.title ?? null;
  const source = initialSource(localUri);

  const { theme } = useTheme();
  const common = commonStyles(theme);
  const typo = typographyStyles(theme);
  const [isPlaying, setIsPlaying] = useState(false);

  const player = useVideoPlayer(source, (p) => {
    p.loop = false;
    p.staysActiveInBackground = true;
    p.showNowPlayingNotification = true;
    p.play();
  });

  useEffect(() => {
    if (localUri) {
      player.replaceAsync(localUri).then(() => player.play()).catch(() => {});
    }
  }, [localUri]);

  useEffect(() => {
    const sub = player.addListener('playingChange', ({ isPlaying: playing }) => {
      setIsPlaying(playing);
    });
    setIsPlaying(player.playing);
    return () => sub.remove();
  }, [player]);

  const togglePlayPause = () => {
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  return (
    <View style={common.screen}>
      <View style={[common.container, { paddingVertical: theme.spacing.sm }]}>
        <View style={[styles.videoWrapper, { backgroundColor: theme.colors.surface, borderRadius: theme.radii.radiusMd }]}>
          <VideoView
            player={player}
            style={styles.video}
            allowsFullscreen
            allowsPictureInPicture
            nativeControls
          />
        </View>
        <View style={[common.row, { marginTop: theme.spacing.md, justifyContent: 'center', gap: theme.spacing.sm }]}>
          <Pressable
            onPress={togglePlayPause}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: theme.colors.primary,
                borderRadius: theme.radii.radiusMd,
                paddingVertical: theme.spacing.sm,
                paddingHorizontal: theme.spacing.lg,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={[typo.bodyMedium, { color: theme.colors.surface }]}>
              {isPlaying ? 'Pause' : 'Play'}
            </Text>
          </Pressable>
        </View>
        <Text style={[typo.caption, { marginTop: theme.spacing.sm }]}>
          {playTitle ? `Playing: ${playTitle}` : 'Fullscreen, PiP & background • Tap video for native controls'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  videoWrapper: {
    width: '100%',
    aspectRatio: 16 / 9,
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
