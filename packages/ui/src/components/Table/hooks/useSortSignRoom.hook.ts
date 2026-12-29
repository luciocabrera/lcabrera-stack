import { use } from 'react';

import type { TableColumn } from '../Table.types';

import { useGetColumnsSorting } from '../contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { withSortSignRoom } from '../utils/withSortSignRoom.util';

export const useSortSignRoom = () => {
  const { columnMenu } = use(TablePresentationContext).features;
  const sorting = useGetColumnsSorting();
  const sortedKeys = new Set<string>(sorting.map(({ columnKey }) => columnKey));

  return <TData>(columns: readonly TableColumn<TData>[]) =>
    columns.map((column) =>
      withSortSignRoom({
        column,
        hasColumnMenu: columnMenu,
        isSorted: sortedKeys.has(column.key),
      }),
    );
};
