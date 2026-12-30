import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  clear: {
    borderRadius: borderRadius.full,
    flexShrink: 0,
    height: '2.25rem',
    width: '2.25rem',
  },
  column: {
    flex: '1',
    minWidth: 0,
  },
  direction: {
    containerType: 'normal',
    flexShrink: 0,
    height: '2.25rem',
    width: 'auto',
  },
  inset: (paddingInline: string) => ({ paddingInline }),
  sort: {
    gap: spacing.xs,
    paddingBlock: spacing.sm,
    alignItems: 'flex-end',
    backgroundColor: colors.surfacePrimary,
    display: { default: 'none', [tableCards.narrow]: 'flex' },
    fontSize: '1rem',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
  },
  unused: {
    visibility: 'hidden',
  },
});
