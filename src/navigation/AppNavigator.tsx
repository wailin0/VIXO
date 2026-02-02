import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabs } from './BottomTabs'; // Use Tabs as main route
import { useTheme } from '../theme/ThemeContext';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
    const { theme } = useTheme();

    return (
        <NavigationContainer>
            <Stack.Navigator
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: theme.colors.background }, // Use default dark
                    animation: 'fade',
                }}
            >
                {/* Main App Entry is the Tab Bar */}
                <Stack.Screen name="MainTabs" component={BottomTabs} />
            </Stack.Navigator>
        </NavigationContainer>
    );
};
