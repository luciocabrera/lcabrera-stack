import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  nested: {
    margin: 0,
    padding: 0,
    borderStyle: 'none',
    minInlineSize: 0,
    paddingInlineStart: spacing.lg,
  },
});
