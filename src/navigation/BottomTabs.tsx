import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { FloatingMenu } from '../components/FloatingMenu';

export const BottomTabs = () => {
    const [currentScreen, setCurrentScreen] = useState<'Home' | 'Explore' | 'Library'>('Home');

    const handleNavigate = (screen: 'Home' | 'Explore' | 'Library') => {
        setCurrentScreen(screen);
    };

    const renderScreen = () => {
        switch (currentScreen) {
            case 'Home':
                return <HomeScreen />;
            case 'Explore':
                return <ExploreScreen />;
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
