import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  gutter: {
    scrollbarGutter: 'stable',
  },
  region: {
    flex: '1 1 auto',
    isolation: {
      default: null,
      '@supports (container-type: scroll-state)': 'isolate',
    },
    minHeight: 0,
  },
  scroll: {
    marginInline: `calc(-1 * ${spacing.xxs})`,
    paddingInline: spacing.xxs,
    paddingBlockEnd: spacing.md,
    paddingBlockStart: spacing.xxs,
    overflowY: 'auto',
  },
  stack: {
    gap: spacing.md,
    display: 'flex',
    flexDirection: 'column',
  },
});
