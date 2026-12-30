/**
 * The column-filter shapes `toQueryFilters` maps to query filters. They are declared once in
 * `@lcabrera/api`, beside the parse that reads them off a request, and re-exported here so the
 * shape a client serialises and the shape this package maps cannot drift apart.
 */

import type { ColumnFilter } from '@lcabrera/api/filters/filters.types';

/** Turns the filter a reader set on a column into the one the query uses. No answer drops the filter. */
export type ColumnFilterMapper = (
  filter: ColumnFilter,
) => ColumnFilter | undefined;

export type {
  BooleanFilter,
  ColumnFilter,
  DateFilter,
  EmptyFilter,
  NumberFilter,
  SelectFilter,
  TextFilter,
} from '@lcabrera/api/filters/filters.types';

/** All columns, none, or the ones named. */
export type IgnoreAccents<TColumn extends string = string> =
  | boolean
  | readonly TColumn[];
