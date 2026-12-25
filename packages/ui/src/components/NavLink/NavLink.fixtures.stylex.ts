import * as stylex from '@stylexjs/stylex';

import { colors } from '#ui/design-system/tokens/colors.stylex';

export const navLinkProbes = stylex.create({
  activeAccent: {
    color: colors.error,
  },
  icon22: {
    height: 22,
    width: 22,
  },
  wrappingLabel: {
    whiteSpace: 'normal',
  },
});
