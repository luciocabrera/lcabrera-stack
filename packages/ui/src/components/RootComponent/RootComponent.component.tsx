import { AppProviders } from '#ui/components/AppProviders';
import { AppShell } from '#ui/components/AppShell';
import { AppConfigProvider } from '#ui/contexts/AppConfigContext';

import type { RootComponentProps } from './RootComponent.types';

export const RootComponent = ({
  appId,
  defaultTheme = 'light',
  getNavigationItems,
  isAuthEnabled = false,
  labels,
  logoutRoute,
  themeOverrides,
}: RootComponentProps) => (
  <AppConfigProvider
    getNavigationItems={getNavigationItems}
    isAuthEnabled={isAuthEnabled}
    logoutRoute={logoutRoute}
  >
    <AppProviders
      appId={appId}
      defaultTheme={defaultTheme}
      labels={labels}
      themeOverrides={themeOverrides}
    >
      <AppShell />
    </AppProviders>
  </AppConfigProvider>
);
