import type { CompiledStyles, StyleXArray } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

/** An app's named themes: the ones a reader can pick, and the one they start with. */
export type AppThemes = {
  /** The key of the theme of a reader who has not picked one: an option's `key`, or `system`. */
  readonly defaultKey: string;
  readonly options: readonly ThemeOption[];
  /** Adds the choice that follows the reader's device. Its key is `system`. */
  readonly system?: SystemThemeOption;
};

/** The named themes as `useTheme` gives them. */
export type NamedThemes = {
  /** Applies and saves a theme by its key. A key the app did not register changes nothing. */
  readonly chooseTheme: (themeKey: string) => void;
  /** The key of the chosen theme: an option's, or `system`. */
  readonly chosenKey: string;
  /** Every theme a reader can pick, with the `system` one last when the app has it. */
  readonly options: readonly ThemeChoice[];
};

export type SystemThemeOption = {
  /** The key of the option `theme` and `isDarkMode` follow on a dark device. */
  readonly dark: string;
  /** Drawn by an icon-only `ThemePicker`, in the text colour when it uses `currentColor`. Without it, a sun, a moon or a screen. */
  readonly icon?: ReactNode;
  readonly label: ThemeLabel;
  /** The key of the option `theme` and `isDarkMode` follow on a light device. */
  readonly light: string;
  /** Holds both cases, with `prefers-color-scheme: dark` in its values. */
  readonly styles?: ThemeStyles;
};

export type ThemeChoice = {
  readonly icon?: ReactNode;
  readonly key: string;
  readonly label: ThemeLabel;
  /** The option's `colorScheme`, or `system`. */
  readonly preference: ThemePreference;
  readonly styles?: ThemeStyles;
};

export type ThemeContextValue = {
  /** Under the `system` preference this is `false` on the server and in the first client render. */
  readonly isDarkMode: boolean;
  /** Whether the app's `defaultTheme` is `system`, so a reader can go back to it. */
  readonly isSystemThemeOffered?: boolean;
  readonly isThemeFixed?: boolean;
  /** Set when the app passes `themes`. */
  readonly namedThemes?: NamedThemes;
  /** What the reader chose, or `defaultTheme` when they chose nothing. For a named theme, its `colorScheme`. */
  readonly preference: ThemePreference;
  /** `system` removes the saved choice, so a reload goes back to `defaultTheme`. With `themes` it saves the option for that preference, and does nothing when there is none. */
  readonly setPreference: (preference: ThemePreference) => void;
  readonly setTheme: (theme: ThemeMode) => void;
  /** The mode on screen. Under the `system` preference it follows the device after the first client render. */
  readonly theme: ThemeMode;
  readonly themeOverrides?: ThemeOverrides;
  readonly toggleTheme: () => void;
};

/** One text for every reader, or one per BCP 47 language tag. */
export type ThemeLabel = Readonly<Record<string, string>> | string;

export type ThemeMode = 'dark' | 'light';

export type ThemeOption = {
  readonly colorScheme: ThemeMode;
  /** Drawn by an icon-only `ThemePicker`, in the text colour when it uses `currentColor`. Without it, a sun, a moon or a screen. */
  readonly icon?: ReactNode;
  /** Saved in the theme cookie. An option with the key `system` is ignored: that key is the device's. */
  readonly key: string;
  readonly label: ThemeLabel;
  /** A `stylex.createTheme` result, or a list of them. A token left out keeps the built-in value of `colorScheme`. */
  readonly styles?: ThemeStyles;
};

/** A `stylex.createTheme` result, or a list of them, per preference. One left out keeps the built-in theme. */
export type ThemeOverrides = Readonly<
  Partial<Record<ThemePreference, ThemeStyles>>
>;

/** `system` follows the colour scheme of the reader's device. */
export type ThemePreference = 'system' | ThemeMode;

export type ThemeStyles = StyleXArray<CompiledStyles>;
