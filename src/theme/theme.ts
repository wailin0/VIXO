export const palette = {
    black: '#0F0F0F',
    white: '#FFFFFF',
    red: '#FF3B30',
    slate: {
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
    },
    glass: {
        dark: 'rgba(30,30,30, 0.85)',
        light: 'rgba(255,255,255, 0.85)',
    }
} as const;

export type ThemeType = {
    dark: boolean;
    colors: {
        background: string;
        surface: string;
        primary: string;
        text: string;
        textSecondary: string;
        border: string;
        glass: string;
    };
    spacing: typeof spacing;
    typography: typeof typography;
};

const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
};

const typography = {
    h1: { fontSize: 32, fontWeight: '700' as const, letterSpacing: -1 },
    h2: { fontSize: 24, fontWeight: '600' as const, letterSpacing: -0.5 },
    h3: { fontSize: 20, fontWeight: '600' as const, letterSpacing: -0.25 },
    body: { fontSize: 16, fontWeight: '400' as const },
    caption: { fontSize: 13, fontWeight: '400' as const },
};

export const darkTheme: ThemeType = {
    dark: true,
    colors: {
        background: palette.black,
        surface: palette.slate[900],
        primary: palette.red,
        text: palette.white,
        textSecondary: palette.slate[400],
        border: palette.slate[800],
        glass: palette.glass.dark,
    },
    spacing,
    typography,
};

export const lightTheme: ThemeType = {
    dark: false,
    colors: {
        background: palette.slate[100],
        surface: palette.white,
        primary: palette.red,
        text: palette.slate[900],
        textSecondary: palette.slate[500],
        border: palette.slate[200],
        glass: palette.glass.light,
    },
    spacing,
    typography,
};
