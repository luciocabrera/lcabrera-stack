import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  box: {
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  buttons: {
    gap: spacing.xs,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(5.5rem, 1fr))',
  },
  item: {
    gap: spacing.xs,
    alignItems: 'center',
    display: 'flex',
  },
  picture: {
    flexShrink: 0,
  },
  select: {
    marginBottom: spacing.sm,
    maxWidth: '12rem',
  },
});
