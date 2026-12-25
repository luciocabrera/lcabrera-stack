import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  cell: {
    gap: spacing.xxs,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
  },
});
