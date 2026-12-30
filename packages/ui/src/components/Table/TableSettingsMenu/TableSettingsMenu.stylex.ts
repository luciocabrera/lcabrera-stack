import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';
import { touchText } from '#ui/design-system/tokens/touchText.stylex';

export const styles = stylex.create({
  menu: {
    width: 'auto',
  },
  // The resets are the `<dialog>` user-agent defaults.
  panel: {
    margin: 0,
    padding: 0,
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: 'inherit',
    height: 'auto',
    width: 'auto',
  },
  nothingOnPhone: {
    display: { default: 'flex', [tableCards.phone]: 'none' },
  },
  trigger: {
    outlineOffset: '-2px',
    minHeight: { default: null, [touchText.coarsePointer]: '44px' },
    minWidth: { default: null, [touchText.coarsePointer]: '44px' },
  },
  heading: {
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
  },
  lineBox: {
    margin: 0,
  },
  line: {
    borderRadius: borderRadius.sm,
    gap: spacing.sm,
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    alignItems: 'center',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.backgroundSecondary,
    },
    cursor: 'pointer',
    display: 'flex',
    minHeight: '2.75rem',
  },
  lineDisabled: {
    backgroundColor: 'transparent',
    cursor: 'not-allowed',
  },
  lineWithReason: {
    paddingBlock: spacing.xxs,
    alignItems: 'flex-start',
  },
  reasonHidden: {
    visibility: 'hidden',
  },
});
