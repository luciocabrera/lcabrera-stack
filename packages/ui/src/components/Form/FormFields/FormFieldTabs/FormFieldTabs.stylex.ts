import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  header: {
    gap: spacing.xs,
    alignItems: 'center',
    display: 'inline-flex',
  },
  panel: {
    paddingBlock: spacing.xxs,
  },
  scrollEnd: {
    paddingBlockEnd: spacing.md,
  },
});
