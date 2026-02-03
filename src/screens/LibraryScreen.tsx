import React, { useState, useMemo } from 'react';
import { View, FlatList, TouchableOpacity, Alert, Image, StyleSheet, TextInput, Modal, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../components/Text';
import { useDownloadStore } from '../store/useDownloadStore';
import { usePlayerStore } from '../store/usePlayerStore';
import { useTheme } from '../theme/ThemeContext';
import { Download, Trash2, Search, ChevronDown, Shuffle } from 'lucide-react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { DownloadedVideo } from '../types';

type SortOption = 'name-asc' | 'name-desc' | 'date-asc' | 'date-desc';

export const LibraryScreen = () => {
    const { downloads, removeDownload } = useDownloadStore();
    const { playWithQueue } = usePlayerStore();
    const { theme } = useTheme();
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('date-desc');
    const [sortModalVisible, setSortModalVisible] = useState(false);
    const [shuffle, setShuffle] = useState(false);

    const filteredAndSortedDownloads = useMemo(() => {
        let result = [...downloads];
        if (searchQuery.trim()) {
            const q = searchQuery.trim().toLowerCase();
            result = result.filter(
                (d) =>
                    d.title.toLowerCase().includes(q) ||
                    d.uploaderName.toLowerCase().includes(q)
            );
        }
        result.sort((a, b) => {
            switch (sortBy) {
                case 'name-asc':
                    return a.title.localeCompare(b.title);
                case 'name-desc':
                    return b.title.localeCompare(a.title);
                case 'date-asc':
                    return a.downloadDate - b.downloadDate;
                case 'date-desc':
                    return b.downloadDate - a.downloadDate;
                default:
                    return 0;
            }
        });
        return result;
    }, [downloads, searchQuery, sortBy]);

    const sortLabels: Record<SortOption, string> = {
        'name-asc': 'Name A–Z',
        'name-desc': 'Name Z–A',
        'date-asc': 'Date Added (Oldest)',
        'date-desc': 'Date Added (Newest)',
    };
    const sortLabel = sortLabels[sortBy];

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

    const renderItem = ({ item }: { item: DownloadedVideo }) => (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: theme.colors.surface }]}
            onPress={() => playWithQueue(item, filteredAndSortedDownloads, shuffle)}
            activeOpacity={0.8}
        >
            <Image source={{ uri: item.thumbnailUrl }} style={styles.thumb} />
            <View style={styles.info}>
                <Text variant="body" numberOfLines={2} style={styles.title}>{item.title}</Text>
                <Text variant="caption">{item.uploaderName}</Text>
                <Text variant="caption" color={theme.colors.primary} style={{ marginTop: 4 }}>Saved Offline</Text>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity
                    style={[styles.btn]}
                    onPress={() => confirmDelete(item.id, item.localFilePath)}
                >
                    <Trash2 size={20} color={theme.colors.textSecondary} />
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <View style={{ padding: 16 }}>
                <Text variant="h2">My Library</Text>
                <Text variant="body" color="#888">{downloads.length} Videos Downloaded</Text>

                <View style={[styles.searchRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
                    <Search size={18} color={theme.colors.textSecondary} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.colors.text }]}
                        placeholder="Search library..."
                        placeholderTextColor={theme.colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                <View style={styles.sortShuffleRow}>
                    <TouchableOpacity
                        style={[styles.sortButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                        onPress={() => setSortModalVisible(true)}
                    >
                        <Text variant="caption" color={theme.colors.text}>Sort: {sortLabel}</Text>
                        <ChevronDown size={16} color={theme.colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.shuffleButton, { backgroundColor: shuffle ? theme.colors.primary : theme.colors.surface, borderColor: theme.colors.border }]}
                        onPress={() => setShuffle(!shuffle)}
                    >
                        <Shuffle size={16} color={shuffle ? '#fff' : theme.colors.text} />
                        <Text variant="caption" color={shuffle ? '#fff' : theme.colors.text}>Shuffle</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <Modal
                visible={sortModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setSortModalVisible(false)}
            >
                <Pressable style={styles.modalOverlay} onPress={() => setSortModalVisible(false)}>
                    <Pressable style={[styles.sortModal, { backgroundColor: theme.colors.surface }]} onPress={() => {}}>
                        <Text variant="h3" style={{ marginBottom: 12 }}>Sort by</Text>
                        {(['name-asc', 'name-desc', 'date-desc', 'date-asc'] as SortOption[]).map((opt) => (
                            <TouchableOpacity
                                key={opt}
                                style={[styles.sortOption, sortBy === opt && { backgroundColor: theme.colors.glass }]}
                                onPress={() => {
                                    setSortBy(opt);
                                    setSortModalVisible(false);
                                }}
                            >
                                <Text variant="body" color={sortBy === opt ? theme.colors.primary : theme.colors.text}>
                                    {sortLabels[opt]}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </Pressable>
                </Pressable>
            </Modal>

            {downloads.length === 0 ? (
                <View style={styles.empty}>
                    <Download size={48} color={theme.colors.border} />
                    <Text variant="body" color={theme.colors.textSecondary} style={{ marginTop: 16 }}>
                        No downloads yet.
                    </Text>
                </View>
            ) : filteredAndSortedDownloads.length === 0 ? (
                <View style={styles.empty}>
                    <Search size={48} color={theme.colors.border} />
                    <Text variant="body" color={theme.colors.textSecondary} style={{ marginTop: 16 }}>
                        No results for "{searchQuery}"
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={filteredAndSortedDownloads}
                    keyExtractor={item => item.id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16 }}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        marginTop: 12,
        borderWidth: 1,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 0,
    },
    sortShuffleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 8,
    },
    sortButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        gap: 6,
    },
    shuffleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        borderWidth: 1,
        gap: 6,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    sortModal: {
        width: '100%',
        maxWidth: 320,
        borderRadius: 16,
        padding: 20,
    },
    sortOption: {
        paddingVertical: 14,
        paddingHorizontal: 12,
        borderRadius: 10,
        marginBottom: 4,
    },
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
