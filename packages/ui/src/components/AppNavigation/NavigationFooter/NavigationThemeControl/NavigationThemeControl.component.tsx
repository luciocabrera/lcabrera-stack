import { Button } from '#ui/components/Button';
import {
  useGetGlobalNavigationCollapsedPreference,
  useGetGlobalNavigationSizePreference,
} from '#ui/contexts/GlobalSettingsContext/selectors';
import { useTheme } from '#ui/hooks/useTheme.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { NAV_DENSITY } from '../../AppNavigation.constants';
import { styles } from '../../AppNavigation.stylex';

export const NavigationThemeControl = () => {
  const { navigation } = useTranslations();
  const navigationCollapsedPreference =
    useGetGlobalNavigationCollapsedPreference();
  const navigationSizePreference = useGetGlobalNavigationSizePreference();
  const { isDarkMode, toggleTheme } = useTheme();

  const isCollapsed = navigationCollapsedPreference === 'collapsed';
  const density = NAV_DENSITY[navigationSizePreference ?? 'medium'];
  const themeLabel = isDarkMode ? navigation.lightMode : navigation.darkMode;

  return (
    <Button
      aria-label={themeLabel}
      customStylex={isCollapsed ? undefined : styles.footerButtonExpanded}
      icon={isDarkMode ? '☀️' : '🌙'}
      isIconOnly={isCollapsed}
      onClick={toggleTheme}
      size={density.controlButtonSize}
      tooltipContent={isCollapsed ? themeLabel : undefined}
      tooltipPlacement='right'
      variant='ghost'
    >
      {themeLabel}
    </Button>
  );
};
