import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { FloatingMenu } from '../components/FloatingMenu';

export const BottomTabs = () => {
    const [currentScreen, setCurrentScreen] = useState<'Home' | 'Library'>('Home');

    const handleNavigate = (screen: 'Home' | 'Library') => {
        setCurrentScreen(screen);
    };

    const renderScreen = () => {
        switch (currentScreen) {
            case 'Home':
                return <HomeScreen />;
            case 'Library':
                return <LibraryScreen />;
            default:
                return <HomeScreen />;
        }
    };

    return (
        <View style={styles.container}>
            {renderScreen()}
            <FloatingMenu onNavigate={handleNavigate} currentScreen={currentScreen} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
