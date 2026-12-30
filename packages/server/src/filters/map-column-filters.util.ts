import type { ColumnFilter, ColumnFilterMapper } from './filters.types.ts';

type MapColumnFiltersArgs = {
  readonly filterMappers: Readonly<Partial<Record<string, ColumnFilterMapper>>>;
  readonly filters: Readonly<Record<string, ColumnFilter>>;
};

export const mapColumnFilters = ({
  filterMappers,
  filters,
}: MapColumnFiltersArgs) => {
  const mappers = new Map(Object.entries(filterMappers));

  return Object.entries(filters).flatMap(([column, filter]) => {
    const mapper = mappers.get(column);
    const mapped = mapper === undefined ? filter : mapper(filter);

    return mapped === undefined ? [] : [[column, mapped] as const];
  });
};
