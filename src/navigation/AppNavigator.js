import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import HomeScreen from '../screens/HomeScreen';
import DownloadsScreen from '../screens/DownloadsScreen';
import PlayerScreen from '../screens/PlayerScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();

const tabIcons = {
  Home: { active: 'home', inactive: 'home-outline' },
  Downloads: { active: 'download', inactive: 'download-outline' },
  Player: { active: 'play-circle', inactive: 'play-circle-outline' },
  Settings: { active: 'settings', inactive: 'settings-outline' },
};

export default function AppNavigator() {
  const { theme, isDark } = useTheme();
  const { colors, spacing, fontSizes, fonts } = theme;

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: colors.primary,
          background: colors.background,
          card: colors.tabBar,
          text: colors.text,
          border: colors.tabBarBorder,
          notification: colors.primary,
        },
        fonts: {
          regular: { ...(fonts.regular && { fontFamily: fonts.regular }), fontWeight: '400' },
          medium: { ...(fonts.medium && { fontFamily: fonts.medium }), fontWeight: '500' },
          bold: { ...(fonts.bold && { fontFamily: fonts.bold }), fontWeight: '700' },
          heavy: { ...(fonts.bold && { fontFamily: fonts.bold }), fontWeight: '700' },
        },
      }}
    >
      <Tab.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: theme.colors.surface, borderBottomColor: theme.colors.border },
          headerTitleStyle: { ...(theme.fonts.semibold && { fontFamily: theme.fonts.semibold }), fontSize: theme.fontSizes.title, color: theme.colors.text },
          headerShadowVisible: false,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.tabBarBorder,
          },
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarLabelStyle: { ...(fonts.medium && { fontFamily: fonts.medium }), fontSize: fontSizes.caption },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: 'Home',
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={tabIcons.Home[focused ? 'active' : 'inactive']}
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Downloads"
          component={DownloadsScreen}
          options={{
            tabBarLabel: 'Downloads',
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={tabIcons.Downloads[focused ? 'active' : 'inactive']}
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Player"
          component={PlayerScreen}
          options={{
            tabBarLabel: 'Player',
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={tabIcons.Player[focused ? 'active' : 'inactive']}
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarLabel: 'Settings',
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={tabIcons.Settings[focused ? 'active' : 'inactive']}
                size={size}
                color={color}
              />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
