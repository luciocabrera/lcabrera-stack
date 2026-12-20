import type { ThemePreference } from '#ui/types/theme.types';

type ThemeOption = {
  readonly icon: string;
  readonly labelKey: 'darkMode' | 'lightMode' | 'systemMode';
};

export const THEME_OPTIONS: Readonly<Record<ThemePreference, ThemeOption>> = {
  dark: { icon: '🌙', labelKey: 'darkMode' },
  light: { icon: '☀️', labelKey: 'lightMode' },
  system: { icon: '🖥️', labelKey: 'systemMode' },
};
