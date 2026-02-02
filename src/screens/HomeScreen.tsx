import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Search, Bell, User, Sun, Moon } from 'lucide-react-native';
import { Container } from '../components/Container';
import { Text } from '../components/Text';
import { VideoCard } from '../components/VideoCard';
import { FilterBar } from '../components/FilterBar';
import { useTrendingVideos } from '../hooks/useTrendingVideos';
import { Video } from '../types';
import { usePlayerStore } from '../store/usePlayerStore'; // IMPORTED

const CATEGORIES = ['All', 'Trending', 'Music', 'Gaming', 'News', 'Movies', 'Live', 'Learning'];

export const HomeScreen = () => {
    const { theme, toggleTheme, isDark } = useTheme();
    const [selectedCategory, setSelectedCategory] = useState('All');

    const { data: videos, isLoading, refetch, isRefetching, error } = useTrendingVideos();
    const { playVideo } = usePlayerStore(); // USE STORE

    const handleVideoPress = (video: Video) => {
        playVideo(video); // TRIGGER PLAY
    };

    const renderHeader = () => (
        <View style={[styles.header, { backgroundColor: theme.colors.background }]}>
            <View style={styles.logoContainer}>
                <Text variant="h2" style={{ color: theme.colors.primary, letterSpacing: -1 }}>VIXO</Text>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity onPress={toggleTheme} style={styles.iconButton}>
                    {isDark ? <Sun color={theme.colors.text} size={24} /> : <Moon color={theme.colors.text} size={24} />}
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton}>
                    <Search color={theme.colors.text} size={24} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconButton}>
                    <User color={theme.colors.text} size={24} />
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <Container>
            {renderHeader()}

            <FilterBar
                categories={CATEGORIES}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
            />

            {isLoading && !isRefetching ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={theme.colors.primary} />
                </View>
            ) : error ? (
                <View style={styles.centerContainer}>
                    <Text color={theme.colors.primary}>Failed to load trending videos.</Text>
                    <TouchableOpacity onPress={() => refetch()} style={{ marginTop: 10 }}>
                        <Text variant='body' style={{ textDecorationLine: 'underline' }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={videos || []}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => <VideoCard video={item} onPress={handleVideoPress} />}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl
                            refreshing={isRefetching}
                            onRefresh={refetch}
                            tintColor={theme.colors.primary}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
        </Container>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    iconButton: {
        padding: 4,
    },
    listContent: {
        paddingTop: 10,
        paddingBottom: 80,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    }
});
