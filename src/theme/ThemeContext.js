import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme } from './light';
import { darkTheme } from './dark';

const THEME_STORAGE_KEY = '@vixo_theme_override';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [override, setOverrideState] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((value) => {
      setOverrideState(value); // 'light' | 'dark' | null (system)
      setLoaded(true);
    });
  }, []);

  const setThemeOverride = (value) => {
    setOverrideState(value);
    if (value === null) {
      AsyncStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      AsyncStorage.setItem(THEME_STORAGE_KEY, value);
    }
  };

  const theme = useMemo(() => {
    const mode = override ?? systemScheme ?? 'light';
    return mode === 'dark' ? darkTheme : lightTheme;
  }, [override, systemScheme]);

  const isDark = theme === darkTheme;

  const value = useMemo(
    () => ({
      theme,
      isDark,
      setThemeOverride,
      themeMode: loaded ? (override ?? 'system') : 'system',
    }),
    [theme, isDark, override, loaded]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
