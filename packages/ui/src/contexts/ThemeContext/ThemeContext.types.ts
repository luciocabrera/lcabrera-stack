import type { ReactNode } from 'react';

import type { ThemeOverrides, ThemePreference } from '#ui/types/theme.types';

export type ThemeProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  /** The theme of a reader who has not picked one. `system` follows their device. */
  readonly defaultTheme?: ThemePreference;
  readonly initialTheme?: ThemePreference;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  readonly themeOverrides?: ThemeOverrides;
};
