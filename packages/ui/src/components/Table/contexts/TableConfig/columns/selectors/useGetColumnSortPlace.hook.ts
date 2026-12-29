import type { DataKey } from '#ui/components/Table/Table.types';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetColumnSortPlace = <TData>(columnKey: DataKey<TData>) => {
  const place = useColumnsStore<number, TData>(
    ({ sorting }) =>
      sorting.findIndex((sort) => sort.columnKey === columnKey) + 1,
  );
  const count = useColumnsStore<number, TData>(({ sorting }) =>
    sorting.some((sort) => sort.columnKey === columnKey) ? sorting.length : 0,
  );

  return count > 1 ? { count, place } : undefined;
};
