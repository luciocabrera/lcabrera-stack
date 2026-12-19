import { useLoaderData } from 'react-router';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { LabelsProvider } from '#ui/contexts/LabelsContext';
import { NotificationProvider } from '#ui/contexts/NotificationContext';
import { ThemeProvider } from '#ui/contexts/ThemeContext';

import type {
  AppProvidersLoaderData,
  AppProvidersProps,
} from './AppProviders.types';

export const AppProviders = ({
  appId,
  children,
  defaultTheme = 'light',
  labels,
  themeOverrides,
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
        <LabelsProvider labels={labels}>
          <NotificationProvider>{children}</NotificationProvider>
        </LabelsProvider>
      </GlobalSettingsProvider>
    </ThemeProvider>
  );
};
