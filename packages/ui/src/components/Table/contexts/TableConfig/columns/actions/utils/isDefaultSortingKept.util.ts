import type {
  SortingState,
  TableMetaState,
} from '#ui/components/Table/Table.types';

import { hasSameSorting } from '#ui/components/Table/utils/hasSameSorting.util';

type IsDefaultSortingKeptArgs<TData> = {
  readonly currentSorting?: SortingState<TData>;
  readonly metaState?: Pick<TableMetaState, 'isDefaultSortingActive'>;
  readonly nextSorting: SortingState<TData>;
};

export const isDefaultSortingKept = <TData>({
  currentSorting,
  metaState,
  nextSorting,
}: IsDefaultSortingKeptArgs<TData>) =>
  metaState?.isDefaultSortingActive === true &&
  hasSameSorting({ left: currentSorting, right: nextSorting });
