import type { TableColumn } from '../Table.types';

import { ACTIONS_COLUMN_KEY } from '../Table.constants';
import { resolveColumnCapabilities } from './resolveColumnCapabilities.util';

export type HeaderSortColumn<TData> = Pick<
  TableColumn<TData>,
  'isHeaderHidden' | 'isSortable' | 'key'
>;

export const isHeaderSortable = <TData>(column: HeaderSortColumn<TData>) =>
  column.isHeaderHidden !== true &&
  column.key !== ACTIONS_COLUMN_KEY &&
  resolveColumnCapabilities(column).isSortable;
