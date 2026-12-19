import * as stylex from '@stylexjs/stylex';

import { Navbar } from '#ui/components/Navbar';
import { SidePanelBody } from '#ui/components/SidePanel';
import { useGetAppNavigationItems } from '#ui/contexts/AppConfigContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from '../AppNavigation.stylex';
import { useNavigationLayout } from '../hooks/useNavigationLayout.hook';
import { getBodyDensityStyle } from '../utils';

export const NavigationBody = () => {
  const { navigation } = useTranslations();
  const getNavigationItems = useGetAppNavigationItems();
  const { density, isExpanded, size } = useNavigationLayout();

  const bodyDensityStyle = getBodyDensityStyle(size);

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
