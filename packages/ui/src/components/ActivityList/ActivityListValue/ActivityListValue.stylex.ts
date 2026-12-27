import * as stylex from '@stylexjs/stylex';

import { colors } from '#ui/design-system/tokens/colors.stylex';

export const activityListValueStyles = stylex.create({
  replaced: {
    color: colors.textSecondary,
  },
  value: {
    overflowWrap: 'anywhere',
    whiteSpace: 'pre-line',
    maxWidth: '100%',
    minWidth: 0,
  },
});
