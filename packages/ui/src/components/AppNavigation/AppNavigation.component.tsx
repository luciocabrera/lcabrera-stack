import { SidePanel } from '#ui/components/SidePanel';
import {
  useGetGlobalNavigationCollapsedPreference,
  useGetGlobalNavigationSizePreference,
} from '#ui/contexts/GlobalSettingsContext/selectors';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { NAV_DENSITY } from './AppNavigation.constants';
import { NavigationBody } from './NavigationBody/NavigationBody.component';
import { NavigationFooter } from './NavigationFooter/NavigationFooter.component';
import { NavigationHeader } from './NavigationHeader/NavigationHeader.component';

export const AppNavigation = () => {
  const { navigation } = useTranslations();
  const navigationCollapsedPreference =
    useGetGlobalNavigationCollapsedPreference();
  const navigationSizePreference = useGetGlobalNavigationSizePreference();

  const isExpanded = navigationCollapsedPreference !== 'collapsed';
  const density = NAV_DENSITY[navigationSizePreference ?? 'medium'];

  return (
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
  );
};
