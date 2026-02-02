import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { ExploreScreen } from '../screens/ExploreScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { Home, Compass, FolderHeart } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { Text } from '../components/Text';

const Tab = createBottomTabNavigator();

// Custom Tab Bar Component
const CustomTabBar = ({ state, descriptors, navigation }: any) => {
    const { theme } = useTheme();

    return (
        <View style={[styles.tabContainer, { backgroundColor: theme.colors.glass }]}>
            {state.routes.map((route: any, index: number) => {
                const { options } = descriptors[route.key];
                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                // Icon Mapping
                let IconComponent = Home;
                if (route.name === 'Explore') IconComponent = Compass;
                if (route.name === 'Library') IconComponent = FolderHeart;

                return (
                    <TouchableOpacity
                        key={route.key}
                        onPress={onPress}
                        style={styles.tabButton}
                        activeOpacity={0.7}
                    >
                        <IconComponent
                            color={isFocused ? theme.colors.primary : theme.colors.textSecondary}
                            size={24}
                            strokeWidth={isFocused ? 2.5 : 2}
                        />
                        <Text
                            variant="caption"
                            style={{
                                color: isFocused ? theme.colors.primary : theme.colors.textSecondary,
                                marginTop: 4,
                                fontWeight: isFocused ? '600' : '400',
                                fontSize: 10
                            }}
                        >
                            {route.name}
                        </Text>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

export const BottomTabs = () => {
    return (
        <Tab.Navigator
            tabBar={props => <CustomTabBar {...props} />}
            screenOptions={{
                headerShown: false,
                tabBarStyle: {
                    position: 'absolute', // Required for floating effect if using default
                }
            }}
        >
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Explore" component={ExploreScreen} />
            <Tab.Screen name="Library" component={LibraryScreen} />
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        position: 'absolute',
        bottom: 20, // Floating margin
        left: 16,
        right: 16,
        borderRadius: 24, // Pill shape
        height: 70,
        alignItems: 'center',
        justifyContent: 'space-around',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    tabButton: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
});
