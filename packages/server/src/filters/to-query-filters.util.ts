import type { QueryFilter } from '../db/query-builder/query-builder.types.ts';
import type { ColumnFilter, ColumnFilterMapper } from './filters.types.ts';

import { mapColumnFilters } from './map-column-filters.util.ts';
import { toDateQueryFilters } from './to-date-query-filters.util.ts';
import { toNumberQueryFilters } from './to-number-query-filters.util.ts';
import { toSelectQueryFilters } from './to-select-query-filters.util.ts';
import { toTextQueryFilters } from './to-text-query-filters.util.ts';

export type ToQueryFiltersArgs = {
  /** Changes the filter of a column before it becomes a clause. A column left out keeps its filter. */
  readonly filterMappers?: Readonly<
    Partial<Record<string, ColumnFilterMapper>>
  >;
  readonly filters: Readonly<Record<string, ColumnFilter>>;
  /** The IANA zone a date filter on each column counts days in. A column left out uses the session's. */
  readonly timeZones?: Readonly<Partial<Record<string, string>>>;
};

export const toQueryFilters = ({
  filterMappers = {},
  filters,
  timeZones = {},
}: ToQueryFiltersArgs): readonly QueryFilter[] =>
  mapColumnFilters({ filterMappers, filters }).flatMap(
    ([column, filter]): readonly QueryFilter[] => {
      if (filter.type === 'boolean') {
        return [{ column, operator: 'eq', value: filter.value }];
      }
      if (filter.type === 'date') {
        return toDateQueryFilters({
          column,
          filter,
          timeZone: Object.hasOwn(timeZones, column)
            ? timeZones[column]
            : undefined,
        });
      }
      if (filter.type === 'empty') {
        return [
          {
            column,
            operator: filter.operator === 'isEmpty' ? 'isNull' : 'isNotNull',
          },
        ];
      }
      if (filter.type === 'number') {
        return toNumberQueryFilters({ column, filter });
      }
      return filter.type === 'text'
        ? toTextQueryFilters({ column, filter })
        : toSelectQueryFilters({ column, filter });
    },
  );
