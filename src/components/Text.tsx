import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet, TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface TextProps extends RNTextProps {
    variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption';
    color?: string; // Optional override
    center?: boolean;
}

export const Text = ({
    style,
    variant = 'body',
    color,
    center,
    children,
    ...props
}: TextProps) => {
    const { theme } = useTheme();

    const textStyles: TextStyle = {
        ...theme.typography[variant],
        color: color || (variant === 'caption' ? theme.colors.textSecondary : theme.colors.text),
        textAlign: center ? 'center' : 'auto',
    };

    return (
        <RNText style={[textStyles, style]} {...props}>
            {children}
        </RNText>
    );
};
