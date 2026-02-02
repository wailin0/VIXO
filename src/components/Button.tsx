import React from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Text } from './Text';

interface ButtonProps {
    label: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'glass';
    loading?: boolean;
    style?: ViewStyle;
}

export const Button = ({
    label,
    onPress,
    variant = 'primary',
    loading,
    style
}: ButtonProps) => {
    const { theme } = useTheme();

    const getBackgroundColor = () => {
        switch (variant) {
            case 'primary': return theme.colors.primary;
            case 'secondary': return theme.colors.surface;
            case 'glass': return theme.colors.glass;
            default: return theme.colors.primary;
        }
    };

    const getTextColor = () => {
        if (variant === 'secondary' && !theme.dark) return theme.colors.text;
        return '#FFFFFF';
    };

    return (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onPress}
            style={[
                styles.container,
                {
                    backgroundColor: getBackgroundColor(),
                    padding: theme.spacing.md,
                    borderRadius: 12, // Modern Rounded
                },
                variant === 'secondary' && { borderWidth: 1, borderColor: theme.colors.border },
                style
            ]}
            disabled={loading}
        >
            {loading ? (
                <ActivityIndicator color={getTextColor()} />
            ) : (
                <Text variant="body" style={{ fontWeight: '600', color: getTextColor() }} center>
                    {label}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
