import { useState } from 'react';

import type { ThemePreference } from '#ui/types/theme.types';

import { setThemeCookie } from '#ui/utils/theme';

import type { ThemeProviderProps } from './ThemeContext.types';

import { ThemeContext } from './ThemeContext.context';
import { useIsDeviceDark } from './useIsDeviceDark.hook';

export const ThemeProvider = ({
  appId,
  children,
  defaultTheme = 'light',
  initialTheme = defaultTheme,
  isThemeFixed = false,
  onThemeChange,
  themeOverrides,
}: ThemeProviderProps) => {
  const [preferenceState, setPreferenceState] = useState<ThemePreference>(
    () => initialTheme,
  );

  const preference = isThemeFixed ? defaultTheme : preferenceState;
  const isFollowingDevice = preference === 'system';
  const isDeviceDark = useIsDeviceDark({ isFollowingDevice });
  const isDarkMode = isFollowingDevice ? isDeviceDark : preference === 'dark';

  const savePreference =
    onThemeChange ??
    ((newPreference: ThemePreference) => {
      setThemeCookie({ appId, preference: newPreference });
    });

  const setPreference = (newPreference: ThemePreference) => {
    if (isThemeFixed) return;

    setPreferenceState(newPreference);
    savePreference(newPreference);
  };

  const toggleTheme = () => {
    setPreference(isDarkMode ? 'light' : 'dark');
  };

  const value = {
    isDarkMode,
    isSystemThemeOffered: defaultTheme === 'system' && !isThemeFixed,
    isThemeFixed,
    preference,
    setPreference,
    setTheme: setPreference,
    theme: isDarkMode ? ('dark' as const) : ('light' as const),
    themeOverrides,
    toggleTheme,
  };

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
