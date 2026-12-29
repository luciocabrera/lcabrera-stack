import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tablePinVars } from '#ui/components/Table/TableBase/tablePins.stylex';
import { borderRadius, spacing } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const cardsBelow = stylex.create({
  '40rem': { fontSize: '2.5rem' },
  '48rem': { fontSize: '3rem' },
  '56rem': { fontSize: '3.5rem' },
  '64rem': { fontSize: '4rem' },
});

export const cardsAlways = stylex.create({
  cards: { fontSize: '1000rem' },
  table: { fontSize: 0 },
});

export const tableStaticContentStyles = stylex.create({
  actionsExtraWidth: (width: number) => ({
    [tablePinVars.actionsExtraWidth]: `${width}px`,
  }),
  cards: {
    containerName: tableCards.containerName,
    containerType: 'inline-size',
  },
  container: {
    scrollbarColor: `${colors.borderSecondary} transparent`,
    scrollbarWidth: 'thin',
    maxWidth: '100%',
    overflowX: 'auto',
    overflowY: 'hidden',
  },
  containerFill: (headerHeight: number) => ({
    flex: '1',
    isolation: 'isolate',
    outlineStyle: 'none',
    minHeight: 0,
    overflowY: 'auto',
    scrollPaddingTop: headerHeight,
  }),
  rounded: {
    borderRadius: borderRadius.lg,
  },
  tableFill: {
    boxShadow: `0 1px 0 0 ${colors.borderPrimary}`,
  },
  viewBar: {
    gap: spacing.sm,
    paddingBlock: spacing.xs,
    paddingInline: spacing.sm,
    alignItems: 'center',
    backgroundColor: colors.surfacePrimary,
    display: 'flex',
    justifyContent: 'flex-end',
    borderBottomColor: colors.borderSecondary,
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
  },
  wrapper: {
    borderColor: colors.borderPrimary,
    borderStyle: 'solid',
    borderWidth: '1px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
    minWidth: 0,
    width: '100%',
  },
  wrapperFill: {
    flex: '1',
    boxSizing: 'border-box',
    outlineColor: colors.borderFocus,
    outlineOffset: '-1px',
    outlineStyle: {
      default: 'none',
      ':has(> [role="region"]:focus-visible)': 'solid',
    },
    outlineWidth: '2px',
    height: '100%',
    minHeight: 0,
  },
});
