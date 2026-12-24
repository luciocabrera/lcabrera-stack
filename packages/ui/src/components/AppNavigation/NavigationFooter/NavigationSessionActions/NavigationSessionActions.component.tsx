import * as stylex from '@stylexjs/stylex';
import { Form } from 'react-router';

import { Button } from '#ui/components/Button';
import { LogOutIcon } from '#ui/components/Icons/LogOutIcon';
import { useGetAppLogoutRoute } from '#ui/contexts/AppConfigContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from '../../AppNavigation.stylex';
import { useNavigationLayout } from '../../hooks/useNavigationLayout.hook';

export const NavigationSessionActions = () => {
  const { navigation } = useTranslations();
  const logoutRoute = useGetAppLogoutRoute();
  const { density, isExpanded } = useNavigationLayout();

  const isCollapsed = !isExpanded;

  return (
    <Form
      action={logoutRoute}
      method='post'
      {...stylex.props(styles.footerForm)}
    >
      <Button
        aria-label={navigation.logOut}
        customStylex={isCollapsed ? undefined : styles.footerButtonExpanded}
        icon={<LogOutIcon size={density.navIconSize} />}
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
