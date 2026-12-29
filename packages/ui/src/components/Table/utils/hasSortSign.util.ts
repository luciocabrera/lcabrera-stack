import type { TableFeatures } from '../Table.types';
import type { HeaderSortColumn } from './isHeaderSortable.util';

import { isHeaderSortable } from './isHeaderSortable.util';

export type HasSortSignArgs<TData> = {
  readonly column: HeaderSortColumn<TData>;
  readonly features: SortSignFeatures;
  readonly isSorted: boolean;
};

export type SortSignFeatures = Pick<
  Required<TableFeatures>,
  'columnMenu' | 'sortSign'
>;

export const hasSortSign = <TData>({
  column,
  features: { columnMenu, sortSign },
  isSorted,
}: HasSortSignArgs<TData>) =>
  sortSign && (columnMenu || isSorted) && isHeaderSortable(column);
