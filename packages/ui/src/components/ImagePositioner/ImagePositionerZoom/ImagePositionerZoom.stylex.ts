import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  row: {
    gap: spacing.sm,
    alignItems: 'center',
    display: 'flex',
  },
  slider: {
    margin: 0,
    accentColor: colors.brandSecondary,
    blockSize: '2.75rem',
    cursor: { default: 'pointer', ':disabled': 'not-allowed' },
    flexGrow: 1,
    minInlineSize: 0,
  },
});
