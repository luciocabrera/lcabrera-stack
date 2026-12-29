import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  label: {
    whiteSpace: 'nowrap',
  },
  select: {
    flexShrink: 0,
    paddingInlineEnd: spacing.xl,
    width: 'auto',
  },
});
