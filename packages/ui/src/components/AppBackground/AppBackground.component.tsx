import * as stylex from '@stylexjs/stylex';

import {
  darkTheme,
  lightTheme,
  systemTheme,
} from '#ui/design-system/themes/builtIn.stylex';
import { useTheme } from '#ui/hooks/useTheme.hook';
import { toInheritingTheme } from '#ui/utils/theme';

import type { AppBackgroundProps } from './AppBackground.types';

import { colorSchemes, styles } from './AppBackground.stylex';

const BUILT_IN_THEMES = {
  dark: darkTheme,
  light: lightTheme,
  system: systemTheme,
} as const;

export const AppBackground = ({
  children,
  shouldFillViewport = true,
}: AppBackgroundProps) => {
  const { preference, themeOverrides } = useTheme();
  const themeOverride = themeOverrides?.[preference];

  return (
    <div
      {...stylex.props(
        styles.themeBase,
        colorSchemes[preference],
        BUILT_IN_THEMES[preference],
      )}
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
