import type { ReactNode } from 'react';

import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';
import type { GlobalSettingsState } from '#ui/types/globalSettings.types';
import type {
  ThemeMode,
  ThemeOverrides,
  ThemePreference,
} from '#ui/types/theme.types';

export type AppProvidersLoaderData = {
  readonly globalSettings?: GlobalSettingsState;
  readonly language?: string;
  readonly theme?: ThemeMode;
};

export type AppProvidersProps = {
  readonly appId?: string;
  readonly children: ReactNode;
  /** The theme of a reader who has not picked one. `system` follows their device. */
  readonly defaultTheme?: ThemePreference;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  readonly themeOverrides?: ThemeOverrides;
  /** The texts for the reader's language. Anything left out stays in English. */
  readonly translations?: TranslationOverrides;
};
