import type { DataKey } from '#ui/components/Table/Table.types';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetColumnFilter = <TData = Record<string, unknown>>(
  columnKey: DataKey<TData>,
) =>
  useColumnsStore<ColumnFilter | undefined, TData>(
    (state) => state.columnFilters[columnKey],
  );
