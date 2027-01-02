import type { ColumnSizingState, TableColumn } from '../Table.types';

type HasHeldColumnsArgs<TData> = {
  readonly columns: readonly Pick<TableColumn<TData>, 'key'>[];
  readonly columnSizing: ColumnSizingState<TData>;
};

/** Whether every column has a width of its own, so none is left to take the spare room of the table. */
export const hasHeldColumns = <TData>({
  columns,
  columnSizing,
}: HasHeldColumnsArgs<TData>) =>
  columns[0] !== undefined &&
  columns.every(({ key }) => columnSizing[key] !== undefined);
