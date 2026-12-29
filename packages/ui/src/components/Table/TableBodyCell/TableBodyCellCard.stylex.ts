import * as stylex from '@stylexjs/stylex';

import type { TableStaticColumnWidths } from '#ui/components/Table/utils/resolveStaticColumnWidths.util';

import { tableCards } from '#ui/components/Table/TableBase/tableCards.stylex';
import { tableDensityVars } from '#ui/components/Table/TableBase/tableDensity.stylex';
import {
  spacing,
  typography,
  zIndex,
} from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

const LAST_ORDER = 9999;

export const tableBodyCellCardStyles = stylex.create({
  actions: {
    flexBasis: {
      default: null,
      [tableCards.narrow]: {
        default: null,
        ':has([data-row-action="single"])': '100%',
      },
    },
    marginInlineStart: {
      default: null,
      [tableCards.narrow]: {
        default: 'auto',
        ':has([data-row-action="single"])': 0,
      },
    },
    order: {
      default: null,
      [tableCards.narrow]: {
        default: 2,
        ':has([data-row-action="single"])': LAST_ORDER,
      },
    },
  },
  actionsWidth: (minWidth: number) => ({
    minWidth: {
      default: minWidth,
      [tableCards.narrow]: `min(${minWidth}px, 100%)`,
    },
  }),
  aside: {
    order: { default: null, [tableCards.narrow]: 1 },
  },
  cardOnly: {
    display: { default: 'none', [tableCards.narrow]: 'block' },
  },
  cardOnlyEmpty: {
    display: 'none',
  },
  cardOnlyField: {
    display: { default: 'none', [tableCards.narrow]: 'flex' },
  },
  cell: (widths: TableStaticColumnWidths) => ({
    paddingInline: {
      default: tableDensityVars.bodyPaddingInline,
      [tableCards.narrow]: 0,
    },
    display: { default: 'table-cell', [tableCards.narrow]: 'block' },
    overflowWrap: { default: null, [tableCards.narrow]: 'anywhere' },
    maxWidth: {
      default: widths.maxWidth ?? null,
      [tableCards.narrow]: '100%',
    },
    minWidth: { default: widths.minWidth ?? null, [tableCards.narrow]: 0 },
    width: { default: widths.width ?? null, [tableCards.narrow]: 'auto' },
  }),
  field: {
    alignItems: { default: 'center', [tableCards.narrow]: 'baseline' },
    columnGap: { default: null, [tableCards.narrow]: spacing.xs },
    display: { default: 'table-cell', [tableCards.narrow]: 'flex' },
    flexBasis: { default: null, [tableCards.narrow]: '100%' },
    flexWrap: { default: null, [tableCards.narrow]: 'wrap' },
    order: { default: null, [tableCards.narrow]: 3 },
  },
  full: {
    flexBasis: { default: null, [tableCards.narrow]: '100%' },
    order: { default: null, [tableCards.narrow]: 4 },
  },
  hidden: {
    display: { default: 'table-cell', [tableCards.narrow]: 'none' },
  },
  lead: {
    flexBasis: { default: null, [tableCards.narrow]: '6rem' },
    flexGrow: { default: null, [tableCards.narrow]: 1 },
    order: { default: null, [tableCards.narrow]: 0 },
  },
  line: {
    alignContent: { default: null, [tableCards.narrow]: 'center' },
    minHeight: { default: null, [tableCards.narrow]: '2rem' },
  },
  lineTitle: {
    flexBasis: { default: null, [tableCards.narrow]: '100%' },
    fontWeight: {
      default: typography.fontWeightNormal,
      [tableCards.narrow]: typography.fontWeightMedium,
    },
  },
  order: (order: number) => ({
    order: { default: null, [tableCards.narrow]: order },
  }),
  pinned: {
    backgroundColor: {
      default: colors.surfaceSecondary,
      [tableCards.narrow]: 'transparent',
    },
    zIndex: {
      default: `calc(${zIndex.sticky} - 1)`,
      [tableCards.narrow]: 'auto',
    },
  },
  pinnedLeft: (offset: number) => ({
    left: { default: offset, [tableCards.narrow]: 'auto' },
  }),
  pinnedRight: (inset: string) => ({
    right: { default: inset, [tableCards.narrow]: 'auto' },
  }),
  pinnedShadowLeft: {
    boxShadow: {
      default: '4px 0 8px -2px rgba(0, 0, 0, 0.08)',
      [tableCards.narrow]: 'none',
    },
  },
  pinnedShadowRight: {
    boxShadow: {
      default: '-4px 0 8px -2px rgba(0, 0, 0, 0.08)',
      [tableCards.narrow]: 'none',
    },
  },
  signRoom: (start: number, end: number) => ({
    paddingInlineEnd: {
      default: `calc(${tableDensityVars.bodyPaddingInline} + ${end}px)`,
      [tableCards.narrow]: 0,
    },
    paddingInlineStart: {
      default: `calc(${tableDensityVars.bodyPaddingInline} + ${start}px)`,
      [tableCards.narrow]: 0,
    },
  }),
  title: {
    fontSize: {
      default: tableDensityVars.bodyFontSize,
      [tableCards.narrow]: typography.fontSizeMd,
    },
    fontWeight: {
      default: typography.fontWeightNormal,
      [tableCards.narrow]: typography.fontWeightMedium,
    },
  },
});
