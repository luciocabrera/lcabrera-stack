import * as stylex from '@stylexjs/stylex';

import { getCompactControlStyle } from '#ui/components/Navbar/utils/getCompactControlStyle.util';
import { SidePanelFooter } from '#ui/components/SidePanel';
import { ThemePicker } from '#ui/components/ThemePicker';
import {
  useGetAppNavigationFooter,
  useGetIsAuthEnabled,
} from '#ui/contexts/AppConfigContext/selectors';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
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
          {namedThemes === undefined ? (
            !isThemeFixed && <NavigationThemeControl />
          ) : (
            <ThemePicker
              customStylex={
                isExpanded
                  ? undefined
                  : [
                      controlSizeVariants[density.controlButtonSize],
                      getCompactControlStyle(density.controlButtonSize),
                      styles.footerThemeIcon,
                    ]
              }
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
