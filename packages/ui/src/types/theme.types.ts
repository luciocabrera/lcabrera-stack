import type { CompiledStyles, StyleXArray } from '@stylexjs/stylex';

export type ThemeContextValue = {
  readonly isDarkMode: boolean;
  readonly isThemeFixed?: boolean;
  readonly setTheme: (theme: ThemeMode) => void;
  readonly theme: ThemeMode;
  readonly themeOverrides?: ThemeOverrides;
  readonly toggleTheme: () => void;
};

export type ThemeMode = 'dark' | 'light';

/** A `stylex.createTheme` result, or a list of them, per mode. A mode left out keeps the built-in theme. */
export type ThemeOverrides = Readonly<Partial<Record<ThemeMode, ThemeStyles>>>;

export type ThemeStyles = StyleXArray<CompiledStyles>;
