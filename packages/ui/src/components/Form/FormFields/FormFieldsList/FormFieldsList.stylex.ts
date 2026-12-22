import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  gutter: {
    scrollbarGutter: 'stable',
  },
  region: {
    flex: '1 1 auto',
    paddingBlockEnd: spacing.md,
    minHeight: 0,
  },
  scroll: {
    marginInline: `calc(-1 * ${spacing.xxs})`,
    paddingInline: spacing.xxs,
    paddingBlockStart: spacing.xxs,
    overflowY: 'auto',
  },
  stack: {
    gap: spacing.md,
    display: 'flex',
    flexDirection: 'column',
  },
});
