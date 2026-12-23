import * as stylex from '@stylexjs/stylex';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  footer: {
    gap: spacing.xs,
    paddingInline: spacing.sm,
    alignItems: 'center',
    display: 'flex',
    flexShrink: 0,
    justifyContent: 'space-between',
    borderTopColor: colors.borderPrimary,
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    height: spacing.xl,
  },
  loadedCount: {
    color: colors.textSecondary,
    fontSize: typography.fontSizeXs,
    textAlign: 'left',
  },
  listFilterGroup: {
    gap: spacing.xxs,
    display: 'flex',
    marginInlineStart: 'auto',
  },
});
