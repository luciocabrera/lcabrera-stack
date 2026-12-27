import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  narrow: {
    containerType: 'inline-size',
    marginTop: spacing.lg,
    maxWidth: '100%',
    width: '24rem',
  },
  outer: {
    containerType: 'inline-size',
  },
  select: {
    marginBottom: spacing.sm,
    maxWidth: '12rem',
  },
});
