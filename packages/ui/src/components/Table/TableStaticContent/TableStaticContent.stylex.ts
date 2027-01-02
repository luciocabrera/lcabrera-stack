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

/** The room of the sideways scroll bar in a table that can be resized, from the width on where it is drawn as a table. */
export const resizableFrom = stylex.create({
  '40rem': {
    overflowX: {
      default: 'scroll',
      '@container table-box (width < 40rem)': 'auto',
    },
  },
  '48rem': {
    overflowX: {
      default: 'scroll',
      '@container table-box (width < 48rem)': 'auto',
    },
  },
  '56rem': {
    overflowX: {
      default: 'scroll',
      '@container table-box (width < 56rem)': 'auto',
    },
  },
  '64rem': {
    overflowX: {
      default: 'scroll',
      '@container table-box (width < 64rem)': 'auto',
    },
  },
});

export const resizableView = stylex.create({
  cards: { overflowX: 'auto' },
  table: { overflowX: { default: 'scroll', [tableCards.phone]: 'auto' } },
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
    containIntrinsicInlineSize: {
      default: null,
      ':has([data-empty-state])': '20rem',
    },
    containerType: {
      default: null,
      ':has([data-empty-state])': 'inline-size',
    },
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
    alignSelf: {
      default: null,
      ':has(~ aside, ~ * > aside)': 'flex-start',
    },
  },
  frameFill: {
    flex: '1',
    outlineColor: colors.borderFocus,
    outlineOffset: '-1px',
    outlineStyle: {
      default: 'none',
      ':has(> [role="region"]:focus-visible)': 'solid',
    },
    outlineWidth: '2px',
  },
  rounded: {
    borderRadius: borderRadius.lg,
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
  wrapperFill: {
    flex: '1',
    overflow: 'visible',
    clipPath: 'inset(-1px)',
    height: '100%',
    minHeight: 0,
  },
});
