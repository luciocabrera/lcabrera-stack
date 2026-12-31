import { useLoaderData, useRouteLoaderData } from 'react-router';

import type { TableDefaults } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.types';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { LanguageContext } from '#ui/contexts/LanguageContext';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { TableDefaultsContext } from '#ui/contexts/TableDefaultsContext/TableDefaultsContext.context';
import { NamedThemeProvider, ThemeProvider } from '#ui/contexts/ThemeContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { DEFAULT_LANGUAGE } from '#ui/utils/language/language.constants';
import { isThemePreference } from '#ui/utils/theme/isThemePreference.util';

import type {
  AppProvidersLoaderData,
  AppProvidersProps,
} from './AppProviders.types';

import { WriteTracker } from './WriteTracker';

const NO_TABLE_DEFAULTS: TableDefaults = {};

export const AppProviders = ({
  appId,
  children,
  defaultTheme = 'light',
  isThemeFixed,
  locale,
  onThemeChange,
  tableDefaults = NO_TABLE_DEFAULTS,
  themeOverrides,
  themes,
  translations,
}: AppProvidersProps) => {
  const rootRouteData = useRouteLoaderData<AppProvidersLoaderData>('root');
  const routeData = useLoaderData<AppProvidersLoaderData | undefined>();
  const globalSettings =
    rootRouteData?.globalSettings ?? routeData?.globalSettings;
  const language =
    rootRouteData?.language ?? routeData?.language ?? DEFAULT_LANGUAGE;
  const theme = rootRouteData?.theme ?? routeData?.theme;

  const content = (
    <GlobalSettingsProvider appId={appId} initialSettings={globalSettings}>
      <LanguageContext value={{ appId, language }}>
        <TranslationsProvider locale={locale} translations={translations}>
          <TableDefaultsContext value={tableDefaults}>
            <NotificationProvider>
              <WriteTracker />
              {children}
            </NotificationProvider>
          </TableDefaultsContext>
        </TranslationsProvider>
      </LanguageContext>
    </GlobalSettingsProvider>
  );

  if (themes !== undefined) {
    return (
      <NamedThemeProvider appId={appId} savedKey={theme} themes={themes}>
        {content}
      </NamedThemeProvider>
    );
  }

  return (
    <ThemeProvider
      appId={appId}
      defaultTheme={defaultTheme}
      initialTheme={isThemePreference(theme) ? theme : undefined}
      isThemeFixed={isThemeFixed}
      onThemeChange={onThemeChange}
      themeOverrides={themeOverrides}
    >
      {content}
    </ThemeProvider>
  );
};
