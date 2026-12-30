import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';

export const styles = stylex.create({
  dates: { gap: spacing.sm, display: 'flex' },
  part: { flexBasis: 0, flexGrow: 1, minWidth: 0 },
});
