import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  bar: {
    gap: spacing.md,
    paddingBlock: spacing.sm,
    alignItems: 'flex-start',
    backgroundColor: colors.surfacePrimary,
    display: 'flex',
    flexShrink: 0,
    flexWrap: 'wrap',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
  },
  inset: (paddingInline: string) => ({ paddingInline }),
});
