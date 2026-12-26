import * as stylex from '@stylexjs/stylex';

import { SidePanelFooter } from '#ui/components/SidePanel';
import { ThemePicker } from '#ui/components/ThemePicker';
import {
  useGetAppNavigationFooter,
  useGetIsAuthEnabled,
} from '#ui/contexts/AppConfigContext/selectors';
import { useTheme } from '#ui/hooks/useTheme.hook';

import { styles } from '../AppNavigation.stylex';
import { useNavigationLayout } from '../hooks/useNavigationLayout.hook';
import { getFooterDensityStyle } from '../utils';
import { NavigationSessionActions } from './NavigationSessionActions/NavigationSessionActions.component';
import { NavigationThemeControl } from './NavigationThemeControl/NavigationThemeControl.component';

export const NavigationFooter = () => {
  const isAuthEnabled = useGetIsAuthEnabled();
  const navigationFooter = useGetAppNavigationFooter();
  const { isThemeFixed, namedThemes } = useTheme();
  const { density, isExpanded, size } = useNavigationLayout();
  const hasAppContent = Boolean(navigationFooter);
  const hasControls = isAuthEnabled || !isThemeFixed;

  return (
    (hasControls || hasAppContent) && (
      <SidePanelFooter>
        <div {...stylex.props(styles.footer, getFooterDensityStyle(size))}>
          {!isThemeFixed && namedThemes === undefined && (
            <NavigationThemeControl />
          )}
          {namedThemes !== undefined && (
            <ThemePicker
              customStylex={isExpanded ? undefined : styles.footerThemeIcon}
              isIconOnly={!isExpanded}
              size={density.controlButtonSize}
            />
          )}
          {isAuthEnabled && <NavigationSessionActions />}
          {navigationFooter}
        </div>
      </SidePanelFooter>
    )
  );
};
