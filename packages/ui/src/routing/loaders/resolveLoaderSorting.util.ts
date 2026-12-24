import type { SortingState } from '#ui/components/Table';

import { deserializeSortingFromURL } from '#ui/utils/urlState';

type ResolveLoaderSortingArgs<TData> = {
  readonly defaultSorting?: SortingState<TData>;
  readonly param: null | string;
};

export const resolveLoaderSorting = <TData>({
  defaultSorting,
  param,
}: ResolveLoaderSortingArgs<TData>) => {
  if (param === null && defaultSorting) return defaultSorting;

  return param ? deserializeSortingFromURL<TData>(param) : [];
};
