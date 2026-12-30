import type { QueryFilter } from '../db/query-builder/query-builder.types.ts';
import type {
  ColumnFilter,
  ColumnFilterMapper,
  IgnoreAccents,
} from './filters.types.ts';

import { isAccentFreeColumn } from './is-accent-free-column.util.ts';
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
  /** Text filters that compare without accents: on every column, or on the ones named. Defaults to none. */
  readonly ignoreAccents?: IgnoreAccents;
  /** The IANA zone a date filter on each column counts days in. A column left out uses the session's. */
  readonly timeZones?: Readonly<Partial<Record<string, string>>>;
};

export const toQueryFilters = ({
  filterMappers = {},
  filters,
  ignoreAccents = false,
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
        ? toTextQueryFilters({
            column,
            filter,
            ignoreAccents: isAccentFreeColumn({ column, ignoreAccents }),
          })
        : toSelectQueryFilters({ column, filter });
    },
  );
