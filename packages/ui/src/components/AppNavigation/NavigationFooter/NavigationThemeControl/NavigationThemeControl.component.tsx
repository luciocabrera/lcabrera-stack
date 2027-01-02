import * as stylex from '@stylexjs/stylex';

import { Button } from '#ui/components/Button';
import { getCompactControlStyle } from '#ui/components/Navbar/utils/getCompactControlStyle.util';
import { THEME_ICONS } from '#ui/components/ThemePicker/ThemePicker.constants';
import { useTheme } from '#ui/hooks/useTheme.hook';
import { useTranslations } from '#ui/hooks/useTranslations.hook';

import { styles } from '../../AppNavigation.stylex';
import { useNavigationLayout } from '../../hooks/useNavigationLayout.hook';
import { getNextThemePreference } from './getNextThemePreference.util';
import { THEME_OPTIONS } from './NavigationThemeControl.constants';

export const NavigationThemeControl = () => {
  const { navigation } = useTranslations();
  const { density, isExpanded } = useNavigationLayout();
  const { isDarkMode, isSystemThemeOffered, preference, setPreference } =
    useTheme();

  const isCollapsed = !isExpanded;
  const nextPreference = getNextThemePreference({
    isDarkMode,
    isSystemThemeOffered,
    preference,
  });
  const { labelKey } = THEME_OPTIONS[nextPreference];
  const themeLabel = navigation[labelKey];
  const handleClick = () => setPreference(nextPreference);

  return (
    <div {...stylex.props(styles.footerControl)}>
      <Button
        aria-label={themeLabel}
        customStylex={
          isCollapsed
            ? getCompactControlStyle(density.controlButtonSize)
            : styles.footerButtonExpanded
        }
        icon={THEME_ICONS[nextPreference]}
        isIconOnly={isCollapsed}
        onClick={handleClick}
        size={density.controlButtonSize}
        tooltipContent={isCollapsed ? themeLabel : undefined}
        tooltipPlacement='right'
        variant='ghost'
      >
        {themeLabel}
      </Button>
    </div>
  );
};
