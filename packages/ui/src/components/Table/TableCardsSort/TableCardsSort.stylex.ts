import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const styles = stylex.create({
  add: {
    alignSelf: 'flex-start',
    containerType: 'normal',
    height: {
      default: '2.25rem',
      [touchText.coarsePointer]: '2.75rem',
    },
    width: 'auto',
  },
  inset: (paddingInline: string) => ({ paddingInline }),
  sort: {
    gap: spacing.xs,
    paddingBlock: spacing.sm,
    backgroundColor: colors.surfacePrimary,
    containerName: 'cards-sort',
    containerType: 'inline-size',
    display: { default: 'none', [tableCards.narrow]: 'flex' },
    flexDirection: 'column',
    fontSize: '1rem',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
  },
});
