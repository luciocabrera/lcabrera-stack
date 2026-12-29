import type { TableColumn } from '../Table.types';
import type { DeclaredQuickFilter } from './TableQuickFilters.types';

import { resolveColumnCapabilities } from '../utils/resolveColumnCapabilities.util';

type GetSearchColumnsArgs<TData> = {
  readonly columns: readonly TableColumn<TData>[];
  readonly quickFilters: readonly DeclaredQuickFilter[];
};

const isSearchable = <TData>(column: TableColumn<TData>) =>
  (column.dataType === undefined || column.dataType === 'string') &&
  column.filterOptionsDescriptor?.kind !== 'static' &&
  resolveColumnCapabilities(column).isFilterable;

export const getSearchColumns = <TData>({
  columns,
  quickFilters,
}: GetSearchColumnsArgs<TData>) =>
  quickFilters.flatMap(({ columnKey, placeholder }) =>
    columns
      .filter((column) => column.key === columnKey && isSearchable(column))
      .map((column) => ({ column, placeholder })),
  );
