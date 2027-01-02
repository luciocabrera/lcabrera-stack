import * as stylex from '@stylexjs/stylex';

import type { TableDensityStep } from '#ui/components/Table/Table.types';

import { spacing, typography } from '#ui/design-system/tokens/base.stylex';
import { colors } from '#ui/design-system/tokens/colors.stylex';

import { tableCards } from './tableCards.stylex';
import { tableDensityVars } from './tableDensity.stylex';
import { tableFillerVars } from './tableFiller.stylex';
import { tableLineVars } from './tableLines.stylex';

const baseStyles = stylex.create({
  table: {
    overflow: 'visible',
    backgroundColor: colors.surfacePrimary,
    borderCollapse: 'separate',
    borderSpacing: 0,
    display: 'table',
    flexDirection: 'column',
    minWidth: 0,
    width: '100%',
  },
  heldColumns: {
    [tableFillerVars.display]: 'table-cell',
  },
});

const tableVariants = stylex.create({
  borderless: {
    borderWidth: 0,
  },
});

const cardStyles = stylex.create({
  lines: {
    [tableLineVars.columnLineWidth]: {
      default: '1px',
      [tableCards.narrow]: '0px',
    },
    [tableLineVars.pinnedEdgeWidth]: {
      default: '2px',
      [tableCards.narrow]: '0px',
    },
  },
  table: {
    display: { default: 'table', [tableCards.narrow]: 'block' },
    fontSize: '1rem',
  },
});

const columnLineStyles = stylex.create({
  hidden: {
    [tableLineVars.columnLineWidth]: '0px',
    [tableLineVars.pinnedEdgeWidth]: '0px',
  },
  shown: {
    [tableLineVars.columnLineWidth]: '1px',
    [tableLineVars.pinnedEdgeWidth]: '2px',
  },
});

type TableDensityVariables = {
  readonly bodyFontSize: string;
  readonly bodyPaddingInline: string;
  readonly headerBandFontSize: string;
  readonly headerFontSize: string;
  readonly headerPaddingInline: string;
};

const densityVariables = stylex.create({
  levels: (variables: TableDensityVariables) => ({
    [tableDensityVars.bodyFontSize]: variables.bodyFontSize,
    [tableDensityVars.bodyPaddingInline]: variables.bodyPaddingInline,
    [tableDensityVars.headerBandFontSize]: variables.headerBandFontSize,
    [tableDensityVars.headerFontSize]: variables.headerFontSize,
    [tableDensityVars.headerPaddingInline]: variables.headerPaddingInline,
  }),
});

type ResolveDensityVariablesArgs = {
  readonly body: TableDensityStep;
  readonly header: TableDensityStep;
};

const resolveDensityVariables = ({
  body,
  header,
}: ResolveDensityVariablesArgs) =>
  densityVariables.levels({
    bodyFontSize: typography[body.bodyFontSize],
    bodyPaddingInline: spacing[body.paddingInline],
    headerBandFontSize: typography[header.headerBandFontSize],
    headerFontSize: typography[header.headerFontSize],
    headerPaddingInline: spacing[header.paddingInline],
  });

export const tableStyles = {
  base: baseStyles.table,
  cards: cardStyles,
  density: resolveDensityVariables,
  heldColumns: baseStyles.heldColumns,
  lines: columnLineStyles,
  variants: tableVariants,
};
