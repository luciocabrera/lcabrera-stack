import * as stylex from '@stylexjs/stylex';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tablePinVars } from '#ui/components/Table/TableBase/tablePins.stylex';
import { borderRadius } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

export const cardsBelow = stylex.create({
  '40rem': { fontSize: '2.5rem' },
  '48rem': { fontSize: '3rem' },
  '56rem': { fontSize: '3.5rem' },
  '64rem': { fontSize: '4rem' },
});

export const cardsAlways = stylex.create({
  cards: { fontSize: '1000rem' },
  table: { fontSize: '1.875rem' },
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
  cornerScroll: {
    containerType: 'inline-size',
    scrollPaddingInlineEnd: '2.75rem',
  },
  resizable: {
    overflowX: 'scroll',
  },
  containerFill: (headerHeight: number) => ({
    flex: '1',
    isolation: 'isolate',
    outlineStyle: 'none',
    minHeight: 0,
    overflowY: 'auto',
    scrollPaddingTop: headerHeight,
  }),
  box: {
    containerName: tableCards.boxName,
    containerType: 'inline-size',
  },
  frame: {
    borderColor: colors.borderPrimary,
    borderStyle: 'solid',
    borderWidth: '1px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
  },
  frameAuto: {
    flex: '1 1 20rem',
  },
  frameFill: {
    flex: '1',
  },
  rounded: {
    borderRadius: borderRadius.lg,
  },
  roundedRing: {
    borderRadius: {
      default: 0,
      ':has(> * > [role="region"]:focus-visible)': borderRadius.lg,
    },
  },
  tableFill: {
    boxShadow: `0 1px 0 0 ${colors.borderPrimary}`,
  },
  wrapper: {
    overflow: 'hidden',
    display: 'flex',
    position: 'relative',
    minWidth: 0,
    width: '100%',
  },
  wrapperAuto: {
    flexWrap: 'wrap',
  },
  wrapperFill: {
    flex: '1',
    outlineColor: colors.borderFocus,
    outlineOffset: '-1px',
    outlineStyle: {
      default: 'none',
      ':has(> * > [role="region"]:focus-visible)': 'solid',
    },
    outlineWidth: '2px',
    height: '100%',
    minHeight: 0,
  },
});
