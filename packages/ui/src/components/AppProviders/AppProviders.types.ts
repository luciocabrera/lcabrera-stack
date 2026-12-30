import type { ReactNode } from 'react';

import type { TableDefaults } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.types';
import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';
import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type {
  AppThemes,
  ThemeOverrides,
  ThemePreference,
} from '#ui/types/theme.types';

export type AppProvidersLoaderData = {
  readonly globalSettings?: GlobalSettingsState;
  readonly language?: string;
  /** The saved choice: `light` or `dark`, or a key of `themes`. */
  readonly theme?: string;
};

export type AppProvidersProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  /** The theme of a reader who has not picked one. `system` follows their device. */
  readonly defaultTheme?: ThemePreference;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  /** BCP 47 tag for dates, numbers and text order. Defaults to the root loader's `language`. */
  readonly locale?: string;
  /** Saves the theme a reader picks, in place of the persist-cookie action. `system` means they chose none. */
  readonly onThemeChange?: (preference: ThemePreference) => void;
  /** How every table of the app starts. A prop on the table and the reader's own choice go first. */
  readonly tableDefaults?: TableDefaults;
  readonly themeOverrides?: ThemeOverrides;
  /** Named themes a reader picks from. Takes the place of `defaultTheme`, `isThemeFixed`, `onThemeChange` and `themeOverrides`. */
  readonly themes?: AppThemes;
  /** The texts for the reader's language. Anything left out stays in English. */
  readonly translations?: TranslationOverrides;
};
