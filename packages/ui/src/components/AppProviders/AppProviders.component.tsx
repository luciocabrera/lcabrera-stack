import { useLoaderData } from 'react-router';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { ThemeProvider } from '#ui/contexts/ThemeContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import type {
  AppProvidersLoaderData,
  AppProvidersProps,
} from './AppProviders.types';

export const AppProviders = ({
  appId,
  children,
  defaultTheme = 'light',
  themeOverrides,
  translations,
}: AppProvidersProps) => {
  const rootData = useLoaderData<AppProvidersLoaderData | undefined>();

  return (
    <ThemeProvider
      appId={appId}
      defaultTheme={defaultTheme}
      initialTheme={rootData?.theme}
      themeOverrides={themeOverrides}
    >
      <GlobalSettingsProvider
        appId={appId}
        initialSettings={rootData?.globalSettings}
      >
        <TranslationsProvider translations={translations}>
          <NotificationProvider>{children}</NotificationProvider>
        </TranslationsProvider>
      </GlobalSettingsProvider>
    </ThemeProvider>
  );
};
