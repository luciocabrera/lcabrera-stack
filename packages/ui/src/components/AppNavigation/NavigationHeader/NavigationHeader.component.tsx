import * as stylex from '@stylexjs/stylex';

import { useSetGlobalNavigationPreferences } from '#ui/contexts/GlobalSettingsContext/actions';
import {
  useGetGlobalNavigationCollapsedPreference,
  useGetGlobalNavigationSizePreference,
} from '#ui/contexts/GlobalSettingsContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { NAV_DENSITY } from '../AppNavigation.constants';
import { styles } from '../AppNavigation.stylex';
import { NavigationHeaderActions } from '../NavigationHeaderActions';
import { getHeaderDensityStyle } from '../utils';

export const NavigationHeader = () => {
  const { navigation } = useTranslations();
  const navigationCollapsedPreference =
    useGetGlobalNavigationCollapsedPreference();
  const navigationSizePreference = useGetGlobalNavigationSizePreference();
  const setGlobalNavigationPreferences = useSetGlobalNavigationPreferences();

  const isExpanded = navigationCollapsedPreference !== 'collapsed';
  const isCollapsed = !isExpanded;

  const density = NAV_DENSITY[navigationSizePreference ?? 'medium'];
  const controlTooltipPlacement = isCollapsed ? 'right' : undefined;

  const headerDensityStyle = getHeaderDensityStyle(navigationSizePreference);

  const handleToggleExpanded = () => {
    setGlobalNavigationPreferences({
      collapsed: isExpanded ? 'collapsed' : 'expanded',
    });
  };

  const headerActions = (
    <NavigationHeaderActions
      controlButtonSize={density.controlButtonSize}
      controlIconSize={density.controlIconSize}
      controlTooltipPlacement={controlTooltipPlacement}
      isCollapsed={isCollapsed}
      isExpanded={isExpanded}
      onToggleExpanded={handleToggleExpanded}
    />
  );

  return (
    <header {...stylex.props(styles.header, headerDensityStyle)}>
      {isExpanded ? (
        <div {...stylex.props(styles.headerRow)}>
          <span {...stylex.props(styles.brandText)}>{navigation.title}</span>
          {headerActions}
        </div>
      ) : (
        headerActions
      )}
    </header>
  );
};
