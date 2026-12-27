import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const activityListChangeStyles = stylex.create({
  change: {
    columnGap: spacing.md,
    display: 'flex',
    flexWrap: 'wrap',
    minWidth: 0,
  },
  content: {
    columnGap: spacing.xs,
    display: 'flex',
    flexBasis: '16rem',
    flexGrow: 1,
    flexWrap: 'wrap',
    overflowWrap: 'anywhere',
    minWidth: 0,
  },
  hidden: {
    display: 'none',
  },
  label: {
    flexBasis: '10rem',
    overflowWrap: 'anywhere',
    minWidth: 0,
  },
});
