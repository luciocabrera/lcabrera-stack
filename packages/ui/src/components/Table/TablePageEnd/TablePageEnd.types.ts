import type { RefObject } from 'react';

import type { TableProps } from '../Table.types';

export type TablePageEndProps<
  TData extends Record<string, unknown>,
  TResponse,
> = Pick<TableProps<TData, TResponse>, 'dataSelector' | 'dataTotalSelector'> & {
  readonly onLoadMore: NonNullable<TableProps<TData, TResponse>['onLoadMore']>;
  readonly scrollContainerRef?: RefObject<HTMLDivElement | null>;
};
