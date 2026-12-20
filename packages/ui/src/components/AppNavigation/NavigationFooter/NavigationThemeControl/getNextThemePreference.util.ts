import type { ThemeContextValue, ThemePreference } from '#ui/types/theme.types';

type GetNextThemePreferenceArgs = Pick<
  ThemeContextValue,
  'isDarkMode' | 'isSystemThemeOffered' | 'preference'
>;

const NEXT_WITH_SYSTEM: Readonly<Record<ThemePreference, ThemePreference>> = {
  dark: 'system',
  light: 'dark',
  system: 'light',
};

export const getNextThemePreference = ({
  isDarkMode,
  isSystemThemeOffered,
  preference,
}: GetNextThemePreferenceArgs) => {
  if (isSystemThemeOffered) return NEXT_WITH_SYSTEM[preference];

  return isDarkMode ? 'light' : 'dark';
};
