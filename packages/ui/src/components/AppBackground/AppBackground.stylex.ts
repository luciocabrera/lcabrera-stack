import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { overlayStyles } from '#ui/design-system/tokens/commons.stylex';

const specific = stylex.create({
  backgroundShell: {
    flex: '1 1 auto',
    display: 'flex',
    minHeight: 0,
  },
  themeBase: { display: 'contents' },
  backgroundOverlay: { opacity: colors.gradientOpacityPrimary },
  base: {
    overflow: 'clip',
    transition: 'background-color 0.3s ease, color 0.3s ease',
    backgroundColor: colors.backgroundPrimary,
    color: colors.textPrimary,
    display: 'flex',
    flexDirection: 'column',
    fontFamily: typography.fontFamily,
  },
  containerHeight: {
    height: '100%',
  },
  viewportHeight: {
    height: stylex.firstThatWorks('100dvh', '100vh'),
  },
});

export const colorSchemes = stylex.create({
  dark: { colorScheme: 'dark' },
  light: { colorScheme: 'light' },
  system: { colorScheme: 'light dark' },
});

export const styles = {
  ...specific,
  ...overlayStyles,
};
