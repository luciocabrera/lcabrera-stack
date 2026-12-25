import type { ColumnFiltersState } from '#ui/components/Table';
import type { ColumnFilter } from '#ui/types/filterOperators.types';

import { deserializeFiltersFromURL } from '#ui/utils/urlState';

import { toDefaultFiltersParam } from './toDefaultFiltersParam.util';

type ResolveLoaderFiltersArgs<TData> = {
  readonly defaultFilters?: Readonly<
    Partial<Record<keyof TData & string, ColumnFilter>>
  >;
  readonly param: null | string | undefined;
};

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
