import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const brandColors = stylex.createTheme(colors, {
  brandSecondary: 'rgb(59, 47, 39)',
});

export const brandTypography = stylex.createTheme(typography, {
  fontFamily: 'Jost, sans-serif',
});
