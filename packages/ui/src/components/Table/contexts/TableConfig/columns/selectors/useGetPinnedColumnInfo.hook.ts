import { use } from 'react';

import type {
  DataKey,
  PinnedColumnInfo,
} from '#ui/components/Table/Table.types';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { withSortSignOffsets } from '#ui/components/Table/utils/withSortSignOffsets.util';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetPinnedColumnInfo = <TData>(columnKey: DataKey<TData>) => {
  const { columnMenu } = use(TablePresentationContext).features;
  const pinInfo = useColumnsStore<PinnedColumnInfo | undefined, TData>(
    (state) => state.pinnedColumnOffsets[columnKey],
  );
  const offset = useColumnsStore<number, TData>(
    (state) =>
      withSortSignOffsets({ columnsState: state, hasColumnMenu: columnMenu })[
        columnKey
      ]?.offset ?? 0,
  );

  return pinInfo && { ...pinInfo, offset };
};
