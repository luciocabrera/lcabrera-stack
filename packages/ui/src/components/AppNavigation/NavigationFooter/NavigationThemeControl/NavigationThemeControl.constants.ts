import type { ThemePreference } from '#ui/types/theme.types';

type ThemeOption = {
  readonly labelKey: 'darkMode' | 'lightMode' | 'systemMode';
};

export const THEME_OPTIONS: Readonly<Record<ThemePreference, ThemeOption>> = {
  dark: { labelKey: 'darkMode' },
  light: { labelKey: 'lightMode' },
  system: { labelKey: 'systemMode' },
};
