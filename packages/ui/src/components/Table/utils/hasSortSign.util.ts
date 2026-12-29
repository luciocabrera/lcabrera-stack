import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { resolveColumnCapabilities } from './resolveColumnCapabilities.util';

export type HasSortSignArgs<TData> = {
  readonly column: Pick<
    TableColumn<TData>,
    'isHeaderHidden' | 'isSortable' | 'key'
  >;
  readonly hasColumnMenu: boolean;
  readonly isSorted: boolean;
};

export const hasSortSign = <TData>({
  column,
  hasColumnMenu,
  isSorted,
}: HasSortSignArgs<TData>) =>
  (hasColumnMenu || isSorted) &&
  column.isHeaderHidden !== true &&
  column.key !== ACTIONS_COLUMN_KEY &&
  resolveColumnCapabilities(column).isSortable;
