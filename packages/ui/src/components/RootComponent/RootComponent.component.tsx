import { AppProviders } from '#ui/components/AppProviders';
import { AppShell } from '#ui/components/AppShell';
import { AppConfigProvider } from '#ui/contexts/AppConfigContext';

import type { RootComponentProps } from './RootComponent.types';

export const RootComponent = ({
  afterContent,
  appId,
  beforeContent,
  defaultTheme = 'light',
  getNavigationItems,
  isAuthEnabled = false,
  isThemeFixed,
  locale,
  logoutRoute,
  navigationFooter,
  themeOverrides,
  translations,
}: RootComponentProps) => (
  <AppConfigProvider
    afterContent={afterContent}
    beforeContent={beforeContent}
    getNavigationItems={getNavigationItems}
    isAuthEnabled={isAuthEnabled}
    logoutRoute={logoutRoute}
    navigationFooter={navigationFooter}
  >
    <AppProviders
      appId={appId}
      defaultTheme={defaultTheme}
      isThemeFixed={isThemeFixed}
      locale={locale}
      themeOverrides={themeOverrides}
      translations={translations}
    >
      <AppShell />
    </AppProviders>
  </AppConfigProvider>
);
