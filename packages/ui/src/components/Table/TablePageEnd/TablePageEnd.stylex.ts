import * as stylex from '@stylexjs/stylex';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  notice: {
    padding: spacing.sm,
    gap: spacing.sm,
    alignItems: 'center',
    color: colors.textSecondary,
    display: 'flex',
    fontSize: typography.fontSizeSm,
    justifyContent: 'center',
  },
  root: {
    position: 'sticky',
    left: 0,
  },
  sentinel: {
    pointerEvents: 'none',
    height: '1px',
    width: '1px',
  },
  status: {
    display: 'block',
  },
});
