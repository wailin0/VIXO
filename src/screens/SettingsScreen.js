import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useTheme } from '../theme';
import { commonStyles } from '../styles/common';
import { typographyStyles } from '../styles/typography';

export default function SettingsScreen() {
  const { theme, isDark, setThemeOverride, themeMode } = useTheme();
  const common = commonStyles(theme);
  const typo = typographyStyles(theme);

  const appearanceOptions = [
    { value: null, label: 'System' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  return (
    <View style={common.screen}>
      <ScrollView style={common.container} contentContainerStyle={{ paddingBottom: theme.spacing.xxl }}>
        <Text style={[typo.title, { marginBottom: theme.spacing.md }]}>Appearance</Text>
        <View style={common.card}>
          {appearanceOptions.map((opt, index) => {
            const isActive = (opt.value ?? 'system') === (themeMode ?? 'system');
            return (
              <TouchableOpacity
                key={opt.label}
                onPress={() => setThemeOverride(opt.value)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.xs,
                  borderBottomWidth: index < appearanceOptions.length - 1 ? 1 : 0,
                  borderBottomColor: theme.colors.borderMuted,
                }}
              >
                <Text style={typo.body}>{opt.label}</Text>
                {isActive && (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: theme.colors.primary,
                    }}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={[typo.caption, { marginTop: theme.spacing.md }]}>
          Current: {themeMode === 'system' ? 'System' : themeMode} • UI is {isDark ? 'dark' : 'light'}
        </Text>
      </ScrollView>
    </View>
  );
}
