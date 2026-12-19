import type { GetNavigationItems } from '#ui/contexts/AppConfigContext/AppConfigContext.types';
import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';
import type { ThemeMode, ThemeOverrides } from '#ui/types/theme.types';

export type RootComponentProps = {
  readonly appId?: string;
  readonly defaultTheme?: ThemeMode;
  readonly getNavigationItems: GetNavigationItems;
  readonly isAuthEnabled?: boolean;
  /** Keeps the app on `defaultTheme`: no theme button, and a saved theme is ignored. */
  readonly isThemeFixed?: boolean;
  readonly logoutRoute?: string;
  readonly themeOverrides?: ThemeOverrides;
  /** The texts for the reader's language. Anything left out stays in English. */
  readonly translations?: TranslationOverrides;
};
