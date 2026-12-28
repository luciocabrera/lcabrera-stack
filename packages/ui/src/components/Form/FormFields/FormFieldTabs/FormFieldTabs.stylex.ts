import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  panel: {
    gap: spacing.md,
    paddingBlock: spacing.xxs,
    display: 'flex',
    flexDirection: 'column',
  },
  scrollEnd: {
    paddingBlockEnd: spacing.md,
  },
});
