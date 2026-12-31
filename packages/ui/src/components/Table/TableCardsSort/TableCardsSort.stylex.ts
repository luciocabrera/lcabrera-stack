import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

const NARROW_SORT = '@container cards-sort (width < 24rem)';
const CONTROL_SIZE = {
  default: '2.25rem',
  [touchText.coarsePointer]: '2.75rem',
};

export const styles = stylex.create({
  clear: {
    borderRadius: borderRadius.full,
    flexShrink: 0,
    visibility: { default: null, ':disabled': 'hidden' },
    height: CONTROL_SIZE,
    width: CONTROL_SIZE,
  },
  column: {
    flex: '1',
    minWidth: 0,
  },
  direction: {
    containerType: 'normal',
    flexShrink: 0,
    height: CONTROL_SIZE,
    width: 'auto',
  },
  directionText: {
    display: { [NARROW_SORT]: 'none', default: null },
  },
  inset: (paddingInline: string) => ({ paddingInline }),
  list: {
    minHeight: { default: null, [touchText.coarsePointer]: '2.75rem' },
  },
  sort: {
    gap: spacing.xs,
    paddingBlock: spacing.sm,
    alignItems: 'flex-end',
    backgroundColor: colors.surfacePrimary,
    containerName: 'cards-sort',
    containerType: 'inline-size',
    display: { default: 'none', [tableCards.narrow]: 'flex' },
    fontSize: '1rem',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
  },
});
