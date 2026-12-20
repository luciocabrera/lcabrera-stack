import { Button } from '#ui/components/Button';
import { useTheme } from '#ui/hooks/useTheme.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from '../../AppNavigation.stylex';
import { useNavigationLayout } from '../../hooks/useNavigationLayout.hook';

export const NavigationThemeControl = () => {
  const { navigation } = useTranslations();
  const { density, isExpanded } = useNavigationLayout();
  const { isDarkMode, toggleTheme } = useTheme();

  const isCollapsed = !isExpanded;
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
