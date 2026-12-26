import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  details: {
    gap: spacing.sm,
    alignItems: 'flex-start',
    display: 'flex',
    flexDirection: 'column',
    minInlineSize: '12rem',
  },
  label: { margin: 0 },
  page: { padding: spacing.lg },
});
