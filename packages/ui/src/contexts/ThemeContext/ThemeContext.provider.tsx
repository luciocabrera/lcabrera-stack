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
  themeOverrides,
}: ThemeProviderProps) => {
  const [themeState, setThemeState] = useState<ThemeMode>(() => initialTheme);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    setThemeCookie({ appId, theme: newTheme });
  };

  const toggleTheme = () => {
    setTheme(themeState === 'dark' ? 'light' : 'dark');
  };

  const value = {
    isDarkMode: themeState === 'dark',
    setTheme,
    theme: themeState,
    themeOverrides,
    toggleTheme,
  };

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
