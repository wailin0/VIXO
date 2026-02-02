import React, { useRef, useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, UIManager, Platform, LayoutAnimation } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './Text';

if (Platform.OS === 'android') {
    if (UIManager.setLayoutAnimationEnabledExperimental) {
        UIManager.setLayoutAnimationEnabledExperimental(true);
    }
}

interface FilterChipProps {
    label: string;
    selected: boolean;
    onPress: () => void;
}

const FilterChip = ({ label, selected, onPress }: FilterChipProps) => {
    const { theme } = useTheme();

    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                styles.chip,
                {
                    backgroundColor: selected ? theme.colors.primary : theme.colors.surface,
                    borderColor: selected ? theme.colors.primary : theme.colors.border,
                }
            ]}
            activeOpacity={0.7}
        >
            <Text
                variant="caption"
                style={{
                    color: selected ? '#FFF' : theme.colors.text,
                    fontWeight: selected ? '600' : '400',
                    fontSize: 13
                }}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
};

interface FilterBarProps {
    categories: string[];
    selectedCategory: string;
    onSelectCategory: (category: string) => void;
}

export const FilterBar = ({ categories, selectedCategory, onSelectCategory }: FilterBarProps) => {
    const { theme } = useTheme();

    const handlePress = (category: string) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        onSelectCategory(category);
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {categories.map((category) => (
                    <FilterChip
                        key={category}
                        label={category}
                        selected={selectedCategory === category}
                        onPress={() => handlePress(category)}
                    />
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingVertical: 8,
    },
    scrollContent: {
        paddingHorizontal: 16,
        gap: 8,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        borderWidth: 1,
        marginRight: 8,
    },
});
