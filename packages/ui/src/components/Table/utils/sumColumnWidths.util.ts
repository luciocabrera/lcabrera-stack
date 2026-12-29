import type { ColumnSizingState, TableColumn } from '../Table.types';

import { resolveColumnWidth } from './resolveColumnWidth.util';

type SumColumnWidthsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly columnSizing: ColumnSizingState<TData>;
};

export const sumColumnWidths = <TData>({
  columns,
  columnSizing,
}: SumColumnWidthsArgs<TData>) =>
  columns.reduce(
    (total, column) =>
      total +
      resolveColumnWidth({ column, sizedWidth: columnSizing[column.key] }),
    0,
  );
