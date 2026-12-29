import { use } from 'react';

import type { TableColumn } from '../Table.types';

import { useGetColumnsSorting } from '../contexts/TableConfig/columns/selectors/useGetColumnsSorting.hook';
import { TablePresentationContext } from '../contexts/TableConfig/TablePresentationContext.context';
import { hasSortSign } from '../utils/hasSortSign.util';
import { withSortSignRoom } from '../utils/withSortSignRoom.util';

export const useSortSignRoom = () => {
  const { columnMenu } = use(TablePresentationContext).features;
  const sorting = useGetColumnsSorting();
  const sortedKeys = new Set<string>(sorting.map(({ columnKey }) => columnKey));

  const toSignArgs = <TData>(column: TableColumn<TData>) => ({
    column,
    hasColumnMenu: columnMenu,
    isSorted: sortedKeys.has(column.key),
  });

  return {
    getSignedKeys: <TData>(columns: readonly TableColumn<TData>[]) =>
      new Set<string>(
        columns
          .filter((column) => hasSortSign(toSignArgs(column)))
          .map(({ key }) => key),
      ),
    withRoom: <TData>(columns: readonly TableColumn<TData>[]) =>
      columns.map((column) => withSortSignRoom(toSignArgs(column))),
  };
};
