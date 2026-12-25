import type { ColumnFiltersState } from '#ui/components/Table';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import {
  deserializeFiltersFromURL,
  serializeExplicitFiltersToURL,
} from '#ui/utils/urlState';

type ResolveLoaderFiltersArgs<TData> = {
  readonly defaultFilters?: Readonly<
    Partial<Record<keyof TData & string, ColumnFilter>>
  >;
  readonly param: null | string | undefined;
};

const toDefaultFiltersParam = (
  defaultFilters: Readonly<Partial<ColumnFiltersState>>,
) =>
  serializeExplicitFiltersToURL(
    Object.fromEntries(
      Object.entries(defaultFilters).filter(
        (entry): entry is [string, ColumnFilter] => entry[1] !== undefined,
      ),
    ),
  );

export const resolveLoaderFilters = <TData>({
  defaultFilters,
  param,
}: ResolveLoaderFiltersArgs<TData>) => {
  const source =
    param === null && defaultFilters
      ? toDefaultFiltersParam(defaultFilters)
      : param;

  return source
    ? deserializeFiltersFromURL<TData>(source)
    : ({} as ColumnFiltersState<TData>);
};
