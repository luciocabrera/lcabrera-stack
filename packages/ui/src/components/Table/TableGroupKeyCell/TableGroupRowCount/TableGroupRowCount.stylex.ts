import * as stylex from '@stylexjs/stylex';

import { typography } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  count: {
    flexShrink: 0,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: typography.fontWeightNormal,
    whiteSpace: 'nowrap',
  },
});
