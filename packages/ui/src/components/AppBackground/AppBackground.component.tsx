import * as stylex from '@stylexjs/stylex';

import { darkTheme } from '#ui/design-system/themes/dark.stylex';
import { lightTheme } from '#ui/design-system/themes/light.stylex';
import { useTheme } from '#ui/hooks/useTheme.hook';
import { toInheritingTheme } from '#ui/utils/theme';

import type { AppBackgroundProps } from './AppBackground.types';

import { styles } from './AppBackground.stylex';

export const AppBackground = ({
  children,
  shouldFillViewport = true,
}: AppBackgroundProps) => {
  const { isDarkMode, theme, themeOverrides } = useTheme();
  const themeOverride = themeOverrides?.[theme];

  return (
    <div
      {...stylex.props(styles.themeBase, isDarkMode ? darkTheme : lightTheme)}
    >
      <div
        {...stylex.props(
          styles.base,
          shouldFillViewport ? styles.viewportHeight : styles.containerHeight,
          themeOverride !== undefined && toInheritingTheme(themeOverride),
        )}
      >
        <div {...stylex.props(styles.backgroundShell, styles.overlayParent)}>
          <div
            {...stylex.props(
              styles.overlay,
              styles.radial,
              styles.backgroundOverlay,
            )}
          />
          {children}
        </div>
      </div>
    </div>
  );
};
