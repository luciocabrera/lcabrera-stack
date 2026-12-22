import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  notice: {
    alignItems: 'baseline',
    columnGap: spacing.sm,
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: spacing.xs,
  },
});
