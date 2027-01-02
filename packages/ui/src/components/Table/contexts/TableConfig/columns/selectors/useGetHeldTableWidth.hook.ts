import { getHeldTableWidth } from '#ui/components/Table/utils/getHeldTableWidth.util';

import { useColumnsStore } from '../useColumnsStore.hook';

type UseGetHeldTableWidthArgs = {
  /** Off, the caller does not draw again with every step of a pull. */
  readonly isEnabled: boolean;
};

export const useGetHeldTableWidth = ({ isEnabled }: UseGetHeldTableWidthArgs) =>
  useColumnsStore(
    ({
      columnSizing,
      pinnedColumnPartition: { centerCols, leftPinnedCols, rightPinnedCols },
    }) =>
      isEnabled
        ? getHeldTableWidth({
            columns: [...leftPinnedCols, ...centerCols, ...rightPinnedCols],
            columnSizing,
          })
        : undefined,
  );
