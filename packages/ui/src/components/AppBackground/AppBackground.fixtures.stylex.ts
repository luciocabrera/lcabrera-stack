import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

import { deviceVariables } from './AppBackground.variables.fixtures.stylex';

export const brandColors = stylex.createTheme(colors, {
  brandSecondary: 'rgb(59, 47, 39)',
});

export const brandTypography = stylex.createTheme(typography, {
  fontFamily: 'Jost, sans-serif',
});

export const deviceColors = stylex.createTheme(colors, {
  backgroundPrimary: deviceVariables.page,
});
