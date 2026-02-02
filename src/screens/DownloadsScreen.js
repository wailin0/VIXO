import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme';
import { commonStyles } from '../styles/common';
import { typographyStyles } from '../styles/typography';
import {
  getDownloads,
  subscribeToDownloads,
  getPlaybackUri,
  deleteDownload,
  startDownload,
} from '../services/downloadManager';
import { SAMPLE_VIDEO_URL } from '../config/constants';

export default function DownloadsScreen() {
  const navigation = useNavigation();
  const { theme } = useTheme();
  const common = commonStyles(theme);
  const typo = typographyStyles(theme);
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const refresh = async () => {
    const items = await getDownloads();
    setList(items);
  };

  useEffect(() => {
    refresh().finally(() => setLoading(false));
    const unsub = subscribeToDownloads(refresh);
    return unsub;
  }, []);

  const onPlay = (item) => {
    const uri = getPlaybackUri(item.path);
    if (uri) {
      navigation.navigate('Player', { localUri: uri, title: item.title });
    }
  };

  const onDelete = async (id) => {
    await deleteDownload(id);
  };

  const onDownloadSample = async () => {
    if (downloading) return;
    setDownloading(true);
    await startDownload('big-buck-bunny', 'Big Buck Bunny (Sample)', SAMPLE_VIDEO_URL);
    setDownloading(false);
  };

  const renderItem = ({ item }) => (
    <View
      style={[
        styles.row,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.radiusMd,
          padding: theme.spacing.md,
          marginBottom: theme.spacing.sm,
        },
      ]}
    >
      <Pressable
        style={styles.rowContent}
        onPress={() => onPlay(item)}
      >
        <Text style={[typo.subtitle, { flex: 1 }]} numberOfLines={2}>
          {item.title}
        </Text>
        {item.status === 'downloading' && (
          <Text style={typo.caption}>
            {Math.round((item.progress ?? 0) * 100)}%
          </Text>
        )}
        {item.status === 'completed' && (
          <Text style={typo.caption}>Tap to play</Text>
        )}
      </Pressable>
      {item.status === 'completed' && (
        <Pressable
          onPress={() => onDelete(item.id)}
          style={({ pressed }) => [
            styles.deleteBtn,
            {
              backgroundColor: theme.colors.error,
              borderRadius: theme.radii.radiusSm,
              paddingVertical: theme.spacing.xs,
              paddingHorizontal: theme.spacing.sm,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text style={[typo.caption, { color: theme.colors.surface }]}>
            Delete
          </Text>
        </Pressable>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={[common.screen, common.center]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={common.screen}>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          {
            padding: theme.spacing.md,
            paddingBottom: theme.spacing.xxl,
          },
        ]}
        ListEmptyComponent={
          <View style={[common.center, { paddingVertical: theme.spacing.xxl }]}>
            <Text style={typo.header}>No downloads yet</Text>
            <Text
              style={[typo.body, { marginTop: theme.spacing.sm, textAlign: 'center' }]}
            >
              Browse YouTube, open a video, and tap Download to save for offline.
              Or try the sample below.
            </Text>
            <Pressable
              onPress={onDownloadSample}
              disabled={downloading}
              style={({ pressed }) => [
                {
                  marginTop: theme.spacing.lg,
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.radii.radiusMd,
                  paddingVertical: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.lg,
                  opacity: pressed || downloading ? 0.8 : 1,
                },
              ]}
            >
              <Text style={[typo.bodyMedium, { color: theme.colors.surface }]}>
                {downloading ? 'Downloading…' : 'Download sample video'}
              </Text>
            </Pressable>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  listContent: {
    flexGrow: 1,
  },
  row: {
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowContent: {
    flex: 1,
  },
  deleteBtn: {
    marginLeft: 8,
  },
});
