import { use } from 'react';

import { TablePresentationContext } from '#ui/components/Table/contexts/TableConfig/TablePresentationContext.context';
import { withSortSignOffsets } from '#ui/components/Table/utils/withSortSignOffsets.util';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useGetPinnedColumnOffsets = () => {
  const { columnMenu } = use(TablePresentationContext).features;
  const columnSizing = useColumnsStore((state) => state.columnSizing);
  const pinnedColumnOffsets = useColumnsStore(
    (state) => state.pinnedColumnOffsets,
  );
  const pinnedColumnPartition = useColumnsStore(
    (state) => state.pinnedColumnPartition,
  );
  const sorting = useColumnsStore((state) => state.sorting);

  return withSortSignOffsets({
    columnsState: {
      columnSizing,
      pinnedColumnOffsets,
      pinnedColumnPartition,
      sorting,
    },
    hasColumnMenu: columnMenu,
  });
};
