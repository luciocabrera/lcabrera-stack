import * as stylex from '@stylexjs/stylex';

import { SidePanelFooter } from '#ui/components/SidePanel';
import {
  useGetAppNavigationFooter,
  useGetIsAuthEnabled,
} from '#ui/contexts/AppConfigContext/selectors';
import { useTheme } from '#ui/hooks/useTheme.hook';

import { styles } from '../AppNavigation.stylex';
import { NavigationSessionActions } from './NavigationSessionActions/NavigationSessionActions.component';
import { NavigationThemeControl } from './NavigationThemeControl/NavigationThemeControl.component';

export const NavigationFooter = () => {
  const isAuthEnabled = useGetIsAuthEnabled();
  const navigationFooter = useGetAppNavigationFooter();
  const { isThemeFixed } = useTheme();
  const hasAppContent = Boolean(navigationFooter);
  const hasControls = isAuthEnabled || !isThemeFixed;

  return (
    (hasControls || hasAppContent) && (
      <SidePanelFooter>
        <div {...stylex.props(styles.footer)}>
          {!isThemeFixed && <NavigationThemeControl />}
          {isAuthEnabled && <NavigationSessionActions />}
          {hasAppContent && navigationFooter}
        </div>
      </SidePanelFooter>
    )
  );
};
