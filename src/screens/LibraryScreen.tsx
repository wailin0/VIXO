import React, { useState } from 'react';
import { View, FlatList, TouchableOpacity, Alert, Image, StyleSheet } from 'react-native';
import { Container } from '../components/Container';
import { Text } from '../components/Text';
import { useDownloadStore } from '../store/useDownloadStore';
import { useTheme } from '../theme/ThemeContext';
import { Download, Trash2, Play } from 'lucide-react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';

export const LibraryScreen = () => {
    const { downloads, removeDownload } = useDownloadStore();
    const { theme } = useTheme();

    const handleDelete = async (videoId: string, filePath: string) => {
        try {
            // Delete file from filesystem
            const path = filePath.replace('file://', '');
            if (await ReactNativeBlobUtil.fs.exists(path)) {
                await ReactNativeBlobUtil.fs.unlink(path);
            }
            // Remove from store
            removeDownload(videoId);
        } catch (e) {
            Alert.alert('Error', 'Could not delete file');
        }
    };

    const confirmDelete = (videoId: string, filePath: string) => {
        Alert.alert(
            "Delete Video",
            "Are you sure you want to remove this video from downloads?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive", onPress: () => handleDelete(videoId, filePath) }
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
            <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} />
            <View style={styles.info}>
                <Text variant="body" numberOfLines={2} style={styles.title}>{item.title}</Text>
                <Text variant="caption">{item.uploaderName}</Text>
                <Text variant="caption" color={theme.colors.primary} style={{ marginTop: 4 }}>Saved Offline</Text>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.btn, { backgroundColor: theme.colors.glass }]}
                    onPress={() => console.log('Play Local', item.localFilePath)}
                >
                    <Play size={20} color={theme.colors.text} fill={theme.colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.btn, { marginLeft: 8 }]}
                    onPress={() => confirmDelete(item.id, item.localFilePath)}
                >
                    <Trash2 size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <Container>
            <View style={{ padding: 16 }}>
                <Text variant="h2">My Library</Text>
                <Text variant="body" color="#888">{downloads.length} Videos Downloaded</Text>
            </View>

            {downloads.length === 0 ? (
                <View style={styles.empty}>
                    <Download size={48} color={theme.colors.border} />
                    <Text variant="body" color={theme.colors.textSecondary} style={{ marginTop: 16 }}>
                        No downloads yet.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={downloads}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16 }}
                />
            )}
        </Container>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        marginBottom: 16,
        borderRadius: 12,
        overflow: 'hidden',
        height: 100,
    },
    thumb: {
        width: 100,
        height: '100%',
    },
    info: {
        flex: 1,
        padding: 10,
        justifyContent: 'center',
    },
    title: {
        fontWeight: '600',
        marginBottom: 4,
        fontSize: 14,
    },
    actions: {
        justifyContent: 'center',
        paddingRight: 10,
        flexDirection: 'row',
        alignItems: 'center'
    },
    btn: {
        padding: 8,
        borderRadius: 20,
    },
    empty: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 100,
    }
});
