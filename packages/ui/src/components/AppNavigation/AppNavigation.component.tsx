import * as stylex from '@stylexjs/stylex';

import { SidePanel } from '#ui/components/SidePanel';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from './AppNavigation.stylex';
import { useNavigationLayout } from './hooks/useNavigationLayout.hook';
import { NavigationBody } from './NavigationBody/NavigationBody.component';
import { NavigationFooter } from './NavigationFooter/NavigationFooter.component';
import { NavigationHeader } from './NavigationHeader/NavigationHeader.component';
import { NavigationPhoneMenu } from './NavigationPhoneMenu/NavigationPhoneMenu.component';

export const AppNavigation = () => {
  const { navigation } = useTranslations();
  const { density, isExpanded } = useNavigationLayout();

  return (
    <>
      <NavigationPhoneMenu />
      <div {...stylex.props(styles.sidebar)}>
        <SidePanel
          aria-label={navigation.label}
          isOpen
          isPinned
          position='left'
          size={isExpanded ? density.expandedSize : density.collapsedSize}
        >
          <NavigationHeader />
          <NavigationBody />
          <NavigationFooter />
        </SidePanel>
      </div>
    </>
  );
};
