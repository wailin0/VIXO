import React from 'react';
import { View, FlatList, ActivityIndicator, RefreshControl, StyleSheet } from 'react-native';
import { Container } from '../components/Container';
import { Text } from '../components/Text';
import { VideoCard } from '../components/VideoCard';
import { useTrendingVideos } from '../hooks/useTrendingVideos';
import { usePlayerStore } from '../store/usePlayerStore';
import { useTheme } from '../theme/ThemeContext';

export const ExploreScreen = () => {
    const { theme } = useTheme();
    const { data: videos, isLoading, refetch, isRefetching } = useTrendingVideos();
    const { playVideo } = usePlayerStore();

    if (isLoading) {
        return (
            <Container center>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </Container>
        );
    }

    return (
        <Container>
            <View style={styles.header}>
                <Text variant="h2">Trending</Text>
                <Text variant="body" color={theme.colors.textSecondary}>
                    {videos?.length ?? 0} videos
                </Text>
            </View>
            <FlatList
                data={videos ?? []}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <VideoCard video={item} onPress={() => playVideo(item)} />
                )}
                contentContainerStyle={styles.list}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefetching && !isLoading}
                        onRefresh={refetch}
                        tintColor={theme.colors.primary}
                    />
                }
            />
        </Container>
    );
};

const styles = StyleSheet.create({
    header: {
        padding: 16,
    },
    list: {
        paddingBottom: 100,
    },
});
