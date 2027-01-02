import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const styles = stylex.create({
  cell: {
    padding: 0,
    borderStyle: 'none',
    borderWidth: 0,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.md,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    textAlign: 'center',
    width: '100%',
  },
  contentBusy: {
    opacity: 0.6,
  },
  illustration: {
    color: colors.textTertiary,
    maxWidth: 'min(320px, 70%)',
    width: '100%',
  },
  row: {
    display: 'table-row',
  },
  rowCards: {
    display: { default: 'table-row', [tableCards.narrow]: 'block' },
  },
  staticViewport: {
    padding: spacing.md,
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    insetInlineStart: 0,
    justifyContent: 'center',
    position: 'sticky',
    width: '100cqi',
  },
  viewport: (height: number, width: number) => ({
    padding: spacing.md,
    overflow: 'hidden',
    alignItems: 'center',
    boxSizing: 'border-box',
    display: 'flex',
    justifyContent: 'center',
    position: 'sticky',
    left: 0,
    minHeight: height > 0 ? `${height}px` : 'auto',
    top: 0,
    width: width > 0 ? `${width}px` : '100%',
  }),
});
