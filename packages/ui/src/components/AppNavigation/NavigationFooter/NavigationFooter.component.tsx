import * as stylex from '@stylexjs/stylex';

import { SidePanelFooter } from '#ui/components/SidePanel';
import { useGetIsAuthEnabled } from '#ui/contexts/AppConfigContext/selectors';
import { useTheme } from '#ui/hooks/useTheme.hook';

import { styles } from '../AppNavigation.stylex';
import { NavigationSessionActions } from './NavigationSessionActions/NavigationSessionActions.component';
import { NavigationThemeControl } from './NavigationThemeControl/NavigationThemeControl.component';

export const NavigationFooter = () => {
  const isAuthEnabled = useGetIsAuthEnabled();
  const { isThemeFixed } = useTheme();
  const hasControls = isAuthEnabled || !isThemeFixed;

  return (
    hasControls && (
      <SidePanelFooter>
        <div {...stylex.props(styles.footer)}>
          {!isThemeFixed && <NavigationThemeControl />}
          {isAuthEnabled && <NavigationSessionActions />}
        </div>
      </SidePanelFooter>
    )
  );
};
