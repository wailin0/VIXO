/**
 * Design tokens – single source of truth for colors, spacing, radii, typography.
 * No magic numbers in screens; all values come from here or from theme (light/dark).
 */

export const colorPalette = {
  light: {
    background: '#f8f9fc',
    surface: '#ffffff',
    surfaceElevated: '#ffffff',
    text: '#1a1d26',
    textSecondary: '#6b7280',
    primary: '#e63946',
    primaryMuted: '#ff6b6b',
    border: '#e5e7eb',
    borderMuted: '#f3f4f6',
    error: '#dc2626',
    success: '#16a34a',
    tabBar: '#ffffff',
    tabBarBorder: '#e5e7eb',
  },
  dark: {
    background: '#0f1117',
    surface: '#1a1d26',
    surfaceElevated: '#23262f',
    text: '#f8f9fc',
    textSecondary: '#9ca3af',
    primary: '#e63946',
    primaryMuted: '#ff6b6b',
    border: '#2d323d',
    borderMuted: '#23262f',
    error: '#ef4444',
    success: '#22c55e',
    tabBar: '#1a1d26',
    tabBarBorder: '#2d323d',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  radiusSm: 6,
  radiusMd: 10,
  radiusLg: 16,
  radiusFull: 9999,
};

export const fontSizes = {
  caption: 12,
  body: 16,
  subtitle: 18,
  title: 20,
  header: 24,
  display: 28,
};

export const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};
