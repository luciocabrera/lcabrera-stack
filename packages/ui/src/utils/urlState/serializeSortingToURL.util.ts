import type { SortingState } from '#ui/components/Table';

import { sortingCodec } from './sortingCodec.util';

type SerializeSortingToURLArgs<TData> = {
  readonly keepWhenEmpty?: boolean;
  readonly sorting: SortingState<TData>;
};

export const serializeSortingToURL = <TData>({
  keepWhenEmpty = false,
  sorting,
}: SerializeSortingToURLArgs<TData>) => {
  const entries = sorting
    .filter(
      (
        entry,
      ): entry is SortingState<TData>[number] & {
        readonly direction: 'asc' | 'desc';
      } => entry.direction !== undefined,
    )
    .map(({ columnKey, direction }) => [columnKey, direction] as const);

  if (entries.length === 0) {
    return keepWhenEmpty ? sortingCodec.serialize({}) : undefined;
  }

  return sortingCodec.serialize(Object.fromEntries(entries));
};
