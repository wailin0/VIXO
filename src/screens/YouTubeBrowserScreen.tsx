import React, { useRef, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl, Dimensions } from 'react-native';
import { WebView } from 'react-native-webview';
import { Container } from '../components/Container';
import { Text } from '../components/Text';
import { useTheme } from '../theme/ThemeContext';
import { ArrowLeft, RefreshCw, X } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

export const YouTubeBrowserScreen = () => {
    const { theme } = useTheme();
    const navigation = useNavigation();
    const webViewRef = useRef<WebView>(null);
    const [isLoading, setIsLoading] = useState(true);

    const goBack = () => {
        navigation.goBack();
    };

    const reload = () => {
        webViewRef.current?.reload();
    };

    return (
        <Container style={{ flex: 1 }}>
            {/* Custom Header */}
            <View style={[styles.header, { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border }]}>
                <TouchableOpacity onPress={goBack} style={styles.btn}>
                    <ArrowLeft size={24} color={theme.colors.text} />
                </TouchableOpacity>
                <Text variant="h2" style={{ flex: 1, marginLeft: 16 }}>YouTube</Text>
                <TouchableOpacity onPress={reload} style={styles.btn}>
                    <RefreshCw size={20} color={theme.colors.text} />
                </TouchableOpacity>
            </View>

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
                onLoadStart={() => setIsLoading(true)}
                onLoadEnd={() => setIsLoading(false)}
                // Enable desktop-like features or cookies for login
                sharedCookiesEnabled={true}
                thirdPartyCookiesEnabled={true}
                domStorageEnabled={true}
                allowsInlineMediaPlayback={true}
            />
        </Container>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        elevation: 2,
    },
    btn: {
        padding: 8,
    },
    loading: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    }
});
