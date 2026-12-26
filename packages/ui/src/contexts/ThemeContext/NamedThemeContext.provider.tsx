import type { ThemePreference } from '#ui/types/theme.types';

import { findThemeKeyForPreference } from '#ui/utils/theme/findThemeKeyForPreference.util';
import { listThemeChoices } from '#ui/utils/theme/listThemeChoices.util';
import { pickedThemeStore } from '#ui/utils/theme/pickedTheme.store';
import { saveThemeKey } from '#ui/utils/theme/saveThemeKey.service';

import type { NamedThemeProviderProps } from './ThemeContext.types';

import { ThemeContext } from './ThemeContext.context';
import { useChosenTheme } from './useChosenTheme.hook';
import { useIsDeviceDark } from './useIsDeviceDark.hook';

export const NamedThemeProvider = ({
  appId,
  children,
  savedKey,
  themes,
}: NamedThemeProviderProps) => {
  const {
    key: chosenKey,
    preference,
    styles,
  } = useChosenTheme({ savedKey, themes });
  const isFollowingDevice = preference === 'system';
  const isDeviceDark = useIsDeviceDark({ isFollowingDevice });
  const deviceMode = isDeviceDark ? 'dark' : 'light';
  const deviceOption = themes.options.find(
    ({ key }) => key === themes.system?.[deviceMode],
  );
  const theme = isFollowingDevice
    ? (deviceOption?.colorScheme ?? deviceMode)
    : preference;
  const isDarkMode = theme === 'dark';
  const options = listThemeChoices(themes);

  const chooseTheme = (themeKey: string) => {
    if (options.every(({ key }) => key !== themeKey)) return;

    pickedThemeStore.set(themeKey);
    void saveThemeKey({ appId, themeKey });
  };

  const setPreference = (newPreference: ThemePreference) => {
    const themeKey = findThemeKeyForPreference({
      preference: newPreference,
      themes,
    });

    if (themeKey !== undefined) chooseTheme(themeKey);
  };

  const toggleTheme = () => {
    setPreference(isDarkMode ? 'light' : 'dark');
  };

  const value = {
    isDarkMode,
    isSystemThemeOffered: themes.system !== undefined,
    isThemeFixed: false,
    namedThemes: { chooseTheme, chosenKey, options },
    preference,
    setPreference,
    setTheme: setPreference,
    theme,
    themeOverrides: { [preference]: styles },
    toggleTheme,
  };

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
