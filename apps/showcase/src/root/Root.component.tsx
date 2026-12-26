import { RootComponent } from '@lcabrera/ui';
import { useRouteLoaderData } from 'react-router';

import { LOGOUT_ROUTE } from '@/auth/auth.constants';
import { APP_ID } from '@/constants/app.constants';
import { DEFAULT_LANGUAGE } from '@/i18n/i18n.constants';
import { getTranslations } from '@/i18n/translations';
import { THEMES } from '@/theme/themes';

import type { loader } from './root.loader';

import { getNavigationItems } from './getNavigationItems.util';

export const Root = () => {
  const rootData = useRouteLoaderData<typeof loader>('root');
  const isEvalsDashboardEnabled = rootData?.isEvalsDashboardEnabled === true;

  return (
    <RootComponent
      appId={APP_ID}
      getNavigationItems={(iconSize) =>
        getNavigationItems({ iconSize, isEvalsDashboardEnabled })
      }
      isAuthEnabled
      logoutRoute={LOGOUT_ROUTE}
      themes={THEMES}
      translations={getTranslations(rootData?.language ?? DEFAULT_LANGUAGE)}
    />
  );
};
