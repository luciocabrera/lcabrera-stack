import { useState } from 'react';

import type { ThemeMode } from '#ui/types/theme.types';

import { setThemeCookie } from '#ui/utils/theme';

import type { ThemeProviderProps } from './ThemeContext.types';

import { ThemeContext } from './ThemeContext.context';

export const ThemeProvider = ({
  appId,
  children,
  defaultTheme = 'light',
  initialTheme = defaultTheme,
  isThemeFixed = false,
  themeOverrides,
}: ThemeProviderProps) => {
  const [themeState, setThemeState] = useState<ThemeMode>(() => initialTheme);

  const theme = isThemeFixed ? defaultTheme : themeState;

  const setTheme = (newTheme: ThemeMode) => {
    if (isThemeFixed) return;

    setThemeState(newTheme);
    setThemeCookie({ appId, theme: newTheme });
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const value = {
    isDarkMode: theme === 'dark',
    isThemeFixed,
    setTheme,
    theme,
    themeOverrides,
    toggleTheme,
  };

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
