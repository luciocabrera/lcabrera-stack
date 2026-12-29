import { spacing } from '@lcabrera/ui/design-system/tokens/base.stylex';
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  box: {
    marginTop: spacing.lg,
  },
  paged: {
    height: '28rem',
    maxWidth: '100%',
    width: '24rem',
  },
});
