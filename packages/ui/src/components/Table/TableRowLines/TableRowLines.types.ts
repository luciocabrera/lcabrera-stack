import type { StyleXStyles } from '@stylexjs/stylex';
import type { ReactNode } from 'react';

import type { TableColumn } from '#ui/components/Table/Table.types';
import type { TableRowProps } from '#ui/components/Table/TableRow/TableRow.types';
import type { TableCellPlace } from '#ui/components/Table/utils/resolveRowLines.util';

export type TableRowLinesProps<TData extends Record<string, unknown>> = Omit<
  TableRowProps,
  'children' | 'customStylex' | 'isHeader' | 'isStriped'
> & {
  readonly columns: readonly TableColumn<TData>[];
  readonly customStylex?: StyleXStyles;
  readonly isStriped: boolean;
  readonly isStructural: boolean;
  readonly renderCell: (args: {
    readonly col: TableColumn<TData>;
    readonly place: TableCellPlace;
  }) => ReactNode;
  readonly row: TData;
};
