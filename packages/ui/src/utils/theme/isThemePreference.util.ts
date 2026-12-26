import type { ThemePreference } from '#ui/types/theme.types';

import { SYSTEM_THEME_KEY, THEME_MODES } from './theme.constants';

const PREFERENCES: ReadonlySet<unknown> = new Set([
  ...THEME_MODES,
  SYSTEM_THEME_KEY,
]);

export const isThemePreference = (value: unknown): value is ThemePreference =>
  PREFERENCES.has(value);
