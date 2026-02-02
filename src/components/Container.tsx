import React from 'react';
import { View, ViewStyle, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface ContainerProps {
    children: React.ReactNode;
    style?: ViewStyle;
    center?: boolean;
    padding?: boolean;
}

export const Container = ({ children, style, center, padding }: ContainerProps) => {
    const { theme } = useTheme();

    return (
        <View style={[
            styles.base,
            { backgroundColor: theme.colors.background },
            center && styles.center,
            padding && { padding: theme.spacing.md },
            style
        ]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    base: {
        flex: 1,
    },
    center: {
        alignItems: 'center',
        justifyContent: 'center',
    },
});
