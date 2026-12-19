import { Form } from 'react-router';

import { Button } from '#ui/components/Button';
import { useGetAppLogoutRoute } from '#ui/contexts/AppConfigContext/selectors';
import {
  useGetGlobalNavigationCollapsedPreference,
  useGetGlobalNavigationSizePreference,
} from '#ui/contexts/GlobalSettingsContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { NAV_DENSITY } from '../../AppNavigation.constants';

export const NavigationSessionActions = () => {
  const { navigation } = useTranslations();
  const logoutRoute = useGetAppLogoutRoute();
  const navigationCollapsedPreference =
    useGetGlobalNavigationCollapsedPreference();
  const navigationSizePreference = useGetGlobalNavigationSizePreference();

  const isCollapsed = navigationCollapsedPreference === 'collapsed';
  const density = NAV_DENSITY[navigationSizePreference ?? 'medium'];

  return (
    <Form action={logoutRoute} method='post'>
      <Button
        aria-label={navigation.logOut}
        icon='🚪'
        isIconOnly={isCollapsed}
        size={density.controlButtonSize}
        tooltipContent={isCollapsed ? navigation.logOut : undefined}
        tooltipPlacement='right'
        type='submit'
        variant='ghost'
      >
        {navigation.logOut}
      </Button>
    </Form>
  );
};
