import type { PaginatedQuery } from '@lcabrera/api/http/http.types';

import type { TableLayoutChoice } from '#ui/components/Table/Table.types';
import type { TableLayoutProps } from '#ui/components/Table/TableLayout/TableLayout.types';
import type { TablePageResponse } from '#ui/types/ui.types';

export type TableRouteDisplayProps<
  TData extends Record<string, unknown>,
  TResponse extends TablePageResponse<TData>,
> = Pick<
  TableLayoutProps<TData, TResponse>,
  | 'actions'
  | 'activeFilterChips'
  | 'canChooseQuickFilters'
  | 'cellPalette'
  | 'cellRenderers'
  | 'dataErrorSelector'
  | 'dataSelector'
  | 'dataTotalSelector'
  | 'emptyNotice'
  | 'emptySearch'
  | 'features'
  | 'quickFilters'
  | 'shouldFillHeight'
  | 'sortMode'
> &
  TableLayoutChoice<TData>;

export type TableRouteViewProps<
  TData extends Record<string, unknown>,
  TResponse extends TablePageResponse<TData>,
> = TableRouteDisplayProps<TData, TResponse> & {
  /** Defaults to a fetcher for the `pagePath` the route loader declares. */
  readonly fetchPage?: (query: PaginatedQuery) => Promise<TResponse>;
};
