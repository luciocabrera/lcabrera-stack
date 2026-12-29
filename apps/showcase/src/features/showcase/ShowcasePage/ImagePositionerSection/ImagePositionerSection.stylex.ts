import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  cover: {
    inlineSize: '12rem',
  },
  row: {
    gap: spacing.xl,
    alignItems: 'flex-start',
    display: 'flex',
    flexWrap: 'wrap',
  },
});
