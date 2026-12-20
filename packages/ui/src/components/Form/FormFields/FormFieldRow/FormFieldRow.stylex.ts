import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

const STACK_BELOW = '26rem';

export const styles = stylex.create({
  cell: (grow: number) => ({
    flexBasis: `calc((${STACK_BELOW} - 100%) * 999)`,
    flexGrow: grow,
    flexShrink: 1,
    minWidth: 0,
  }),
  row: {
    gap: spacing.md,
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
