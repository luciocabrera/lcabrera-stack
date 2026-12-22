import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  footer: {
    gap: spacing.md,
    paddingBlock: spacing.sm,
    paddingInline: 0,
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'flex-end',
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
  },
  tabbed: {
    paddingInline: spacing.sm,
  },
});
