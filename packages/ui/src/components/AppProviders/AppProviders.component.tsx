import { useLoaderData, useRouteLoaderData } from 'react-router';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { LanguageContext } from '#ui/contexts/LanguageContext';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { ThemeProvider } from '#ui/contexts/ThemeContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';

import type {
  AppProvidersLoaderData,
  AppProvidersProps,
} from './AppProviders.types';

export const AppProviders = ({
  appId,
  children,
  defaultTheme = 'light',
  isThemeFixed,
  locale,
  onThemeChange,
  themeOverrides,
  translations,
}: AppProvidersProps) => {
  const rootRouteData = useRouteLoaderData<AppProvidersLoaderData>('root');
  const routeData = useLoaderData<AppProvidersLoaderData | undefined>();
  const globalSettings =
    rootRouteData?.globalSettings ?? routeData?.globalSettings;
  const language =
    rootRouteData?.language ?? routeData?.language ?? DEFAULT_LANGUAGE;
  const theme = rootRouteData?.theme ?? routeData?.theme;

  return (
    <ThemeProvider
      appId={appId}
      defaultTheme={defaultTheme}
      initialTheme={theme}
      isThemeFixed={isThemeFixed}
      onThemeChange={onThemeChange}
      themeOverrides={themeOverrides}
    >
      <GlobalSettingsProvider appId={appId} initialSettings={globalSettings}>
        <LanguageContext value={{ appId, language }}>
          <TranslationsProvider locale={locale} translations={translations}>
            <NotificationProvider>{children}</NotificationProvider>
          </TranslationsProvider>
        </LanguageContext>
      </GlobalSettingsProvider>
    </ThemeProvider>
  );
};
