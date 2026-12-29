import type { TableColumn } from '../Table.types';
import type { HasSortSignArgs } from './hasSortSign.util';

import { hasSortSign } from './hasSortSign.util';
import { resolveColumnMinWidth } from './resolveColumnMinWidth.util';
import { SORT_SIGN_ROOM } from './sortSign.constants';

type WithSortSignRoomArgs<TData> = Omit<HasSortSignArgs<TData>, 'column'> & {
  readonly column: TableColumn<TData>;
};

export const withSortSignRoom = <TData>({
  column,
  hasColumnMenu,
  isSorted,
}: WithSortSignRoomArgs<TData>) => {
  if (!hasSortSign({ column, hasColumnMenu, isSorted })) return column;

  const minWidth = resolveColumnMinWidth(column);
  const withRoom = minWidth + SORT_SIGN_ROOM;

  return {
    ...column,
    minWidth: Math.max(
      minWidth,
      Math.min(withRoom, column.maxWidth ?? withRoom),
    ),
  };
};
