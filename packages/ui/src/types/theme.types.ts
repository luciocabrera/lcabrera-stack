import type { CompiledStyles, StyleXArray } from '@stylexjs/stylex';

export type ThemeContextValue = {
  /** Under the `system` preference this is `false` on the server and in the first client render. */
  readonly isDarkMode: boolean;
  /** Whether the app's `defaultTheme` is `system`, so a reader can go back to it. */
  readonly isSystemThemeOffered?: boolean;
  readonly isThemeFixed?: boolean;
  /** What the reader chose, or `defaultTheme` when they chose nothing. */
  readonly preference: ThemePreference;
  /** `system` removes the saved choice, so a reload goes back to `defaultTheme`. */
  readonly setPreference: (preference: ThemePreference) => void;
  readonly setTheme: (theme: ThemeMode) => void;
  /** The mode on screen. Under the `system` preference it follows the device after the first client render. */
  readonly theme: ThemeMode;
  readonly themeOverrides?: ThemeOverrides;
  readonly toggleTheme: () => void;
};

export type ThemeMode = 'dark' | 'light';

/** A `stylex.createTheme` result, or a list of them, per preference. One left out keeps the built-in theme. */
export type ThemeOverrides = Readonly<
  Partial<Record<ThemePreference, ThemeStyles>>
>;

/** `system` follows the colour scheme of the reader's device. */
export type ThemePreference = 'system' | ThemeMode;

export type ThemeStyles = StyleXArray<CompiledStyles>;
