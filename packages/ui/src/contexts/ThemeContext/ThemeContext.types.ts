import type { ReactNode } from 'react';

import type {
  AppThemes,
  ThemeOverrides,
  ThemePreference,
} from '#ui/types/theme.types';

export type NamedThemeProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly savedKey?: string;
  readonly themes: AppThemes;
};

export type ThemeProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  /** The theme of a reader who has not picked one. `system` follows their device. */
  readonly defaultTheme?: ThemePreference;
  readonly initialTheme?: ThemePreference;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  /** Saves the theme a reader picks, in place of the persist-cookie action. `system` means they chose none. */
  readonly onThemeChange?: (preference: ThemePreference) => void;
  readonly themeOverrides?: ThemeOverrides;
};
