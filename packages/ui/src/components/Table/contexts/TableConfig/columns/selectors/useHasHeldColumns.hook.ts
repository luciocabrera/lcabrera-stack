import { hasHeldColumns } from '#ui/components/Table/utils/hasHeldColumns.util';

import { useColumnsStore } from '../useColumnsStore.hook';

export const useHasHeldColumns = () =>
  useColumnsStore(
    ({
      columnSizing,
      pinnedColumnPartition: { centerCols, leftPinnedCols, rightPinnedCols },
    }) =>
      hasHeldColumns({
        columns: [...leftPinnedCols, ...centerCols, ...rightPinnedCols],
        columnSizing,
      }),
  );
