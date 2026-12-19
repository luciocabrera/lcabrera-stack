import * as stylex from '@stylexjs/stylex';

import { Navbar } from '#ui/components/Navbar';
import { SidePanelBody } from '#ui/components/SidePanel';
import { useGetAppNavigationItems } from '#ui/contexts/AppConfigContext/selectors';
import {
  useGetGlobalNavigationCollapsedPreference,
  useGetGlobalNavigationSizePreference,
} from '#ui/contexts/GlobalSettingsContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { NAV_DENSITY } from '../AppNavigation.constants';
import { styles } from '../AppNavigation.stylex';
import { getBodyDensityStyle } from '../utils';

export const NavigationBody = () => {
  const { navigation } = useTranslations();
  const getNavigationItems = useGetAppNavigationItems();
  const navigationCollapsedPreference =
    useGetGlobalNavigationCollapsedPreference();
  const navigationSizePreference = useGetGlobalNavigationSizePreference();

  const isExpanded = navigationCollapsedPreference !== 'collapsed';

  const density = NAV_DENSITY[navigationSizePreference ?? 'medium'];
  const bodyDensityStyle = getBodyDensityStyle(navigationSizePreference);

  return (
    <SidePanelBody>
      <div {...stylex.props(styles.bodyContent, bodyDensityStyle)}>
        <Navbar
          aria-label={navigation.links}
          data-testid='main-navigation'
          isCompact={!isExpanded}
          items={getNavigationItems(density.navIconSize)}
          orientation='vertical'
          size={density.controlButtonSize}
        />
      </div>
    </SidePanelBody>
  );
};
