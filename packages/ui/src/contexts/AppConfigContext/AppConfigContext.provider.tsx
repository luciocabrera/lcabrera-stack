import type { AppConfigProviderProps } from './AppConfigContext.types';

import { DEFAULT_LOGOUT_ROUTE } from './AppConfigContext.constants';
import { AppConfigContext } from './AppConfigContext.context';

export const AppConfigProvider = ({
  afterContent,
  beforeContent,
  children,
  getNavigationItems,
  isAuthEnabled = false,
  logoutRoute = DEFAULT_LOGOUT_ROUTE,
  navigationFooter,
}: AppConfigProviderProps) => {
  const value = {
    afterContent,
    beforeContent,
    getNavigationItems,
    isAuthEnabled,
    logoutRoute,
    navigationFooter,
  };

  return <AppConfigContext value={value}>{children}</AppConfigContext>;
};
