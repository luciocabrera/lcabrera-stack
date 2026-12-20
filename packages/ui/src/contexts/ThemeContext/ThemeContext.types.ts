import type { ReactNode } from 'react';

import type { ThemeMode, ThemeOverrides } from '#ui/types/theme.types';

export type ThemeProviderProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  readonly defaultTheme?: ThemeMode;
  readonly initialTheme?: ThemeMode;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  readonly themeOverrides?: ThemeOverrides;
};
