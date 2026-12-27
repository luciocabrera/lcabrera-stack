import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  list: {
    margin: 0,
    gap: spacing.xs,
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    width: '100%',
  },
});
