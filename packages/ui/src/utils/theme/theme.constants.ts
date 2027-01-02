import type { ThemeMode } from '#ui/types/theme.types';

export const THEME_COOKIE_NAME = 'theme';

export const SYSTEM_THEME_KEY = 'system';

export const THEME_MODES = [
  'dark',
  'light',
] as const satisfies readonly ThemeMode[];
