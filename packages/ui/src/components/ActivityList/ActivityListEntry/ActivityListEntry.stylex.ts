import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  entry: {
    gap: spacing.xs,
    paddingBlock: spacing.md,
    alignItems: 'flex-start',
    borderBlockEndColor: colors.borderPrimary,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: { default: '1px', ':last-child': 0 },
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  heading: {
    alignItems: 'center',
    columnGap: spacing.xs,
    display: 'flex',
    flexWrap: 'wrap',
    rowGap: spacing.xxs,
    maxWidth: '100%',
  },
  text: {
    overflowWrap: 'anywhere',
    maxWidth: '100%',
    minWidth: 0,
  },
});
