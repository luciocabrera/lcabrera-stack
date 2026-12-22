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
