import type { TableColumn } from '#ui/components/Table/Table.types';

type ToSortRowArgs<TData extends Record<string, unknown>> = {
  readonly columns: readonly Pick<TableColumn<TData>, 'key' | 'sortValue'>[];
  readonly row: TData;
};

export const toSortRow = <TData extends Record<string, unknown>>({
  columns,
  row,
}: ToSortRowArgs<TData>): TData => {
  const sortValues = columns.flatMap(({ key, sortValue }) =>
    sortValue ? [[key, sortValue(row)] as const] : [],
  );

  return sortValues.length === 0
    ? row
    : { ...row, ...Object.fromEntries(sortValues) };
};
