import * as stylex from '@stylexjs/stylex';

import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const groupStyles = stylex.create({
  group: {
    flex: '0 0 auto',
    gap: spacing.xs,
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
  },
  inlineBox: {
    display: 'contents',
  },
  listFolded: {
    display: 'none',
  },
  gapAfter: {
    marginBlockEnd: spacing.sm,
  },
  gapBefore: {
    marginBlockStart: spacing.sm,
  },
  separatorAfter: {
    borderBlockEndColor: colors.borderPrimary,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 1,
    paddingBlockEnd: spacing.xs,
  },
  separatorBefore: {
    borderBlockStartColor: colors.borderPrimary,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: 1,
    paddingBlockStart: spacing.xs,
  },
});
