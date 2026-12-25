import * as stylex from '@stylexjs/stylex';

import { colors } from '#ui/design-system/tokens/colors.stylex';

export const fillProbes = stylex.create({
  brandFill: {
    backgroundColor: colors.brandSecondary,
  },
  isolated: {
    isolation: 'isolate',
  },
  transparentFill: {
    backgroundColor: 'transparent',
  },
});

export const partProbes = stylex.create({
  icon22: {
    height: 22,
    width: 22,
  },
  wrappingLabel: {
    whiteSpace: 'normal',
  },
});
