import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  count: {
    flexShrink: 0,
    fontWeight: typography.fontWeightMedium,
    whiteSpace: 'nowrap',
  },
});
