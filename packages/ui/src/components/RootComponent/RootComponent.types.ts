import type { ReactNode } from 'react';

import type { GetNavigationItems } from '#ui/contexts/AppConfigContext/AppConfigContext.types';
import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';
import type {
  AppThemes,
  ThemeOverrides,
  ThemePreference,
} from '#ui/types/theme.types';

export type RootComponentProps = {
  /** Rendered after `<main>`, below the routed page. */
  readonly afterContent?: ReactNode;
  readonly appId?: string;
  /** Rendered before `<main>`, above the routed page. */
  readonly beforeContent?: ReactNode;
  /** The theme of a reader who has not picked one. `system` follows their device. */
  readonly defaultTheme?: ThemePreference;
  readonly getNavigationItems: GetNavigationItems;
  readonly isAuthEnabled?: boolean;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  /** BCP 47 tag for dates, numbers and text order. Defaults to the root loader's `language`. */
  readonly locale?: string;
  readonly logoutRoute?: string;
  /** Rendered at the end of the navigation footer, after its theme and session controls. */
  readonly navigationFooter?: ReactNode;
  /** Saves the theme a reader picks, in place of the persist-cookie action. `system` means they chose none. */
  readonly onThemeChange?: (preference: ThemePreference) => void;
  readonly themeOverrides?: ThemeOverrides;
  /** Named themes a reader picks from. Takes the place of `defaultTheme`, `isThemeFixed`, `onThemeChange` and `themeOverrides`. */
  readonly themes?: AppThemes;
  /** The texts for the reader's language. Anything left out stays in English. */
  readonly translations?: TranslationOverrides;
};
