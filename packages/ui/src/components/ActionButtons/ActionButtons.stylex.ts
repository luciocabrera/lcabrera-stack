import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  action: {
    flexBasis: 0,
    flexGrow: 1,
    minInlineSize: 'fit-content',
    height: 'auto',
  },
  wholeLabel: {
    overflowWrap: 'anywhere',
    whiteSpace: 'normal',
  },
  container: {
    gap: spacing.sm,
    display: 'flex',
    flexWrap: 'wrap',
    width: '100%',
  },
});
