import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  field: {
    gap: spacing.xs,
    display: 'flex',
    flexBasis: '14rem',
    flexDirection: 'column',
    flexGrow: 1,
    maxWidth: '28rem',
    minWidth: 0,
  },
  wide: { flexBasis: '20rem' },
});
