import type { DataKey } from '../Table.types';

import { useTableConfigContextValue } from '../contexts/TableConfig/useTableConfigContextValue.hook';
import { measureColumnWidths } from './utils/measureColumnWidths.util';

/** Reads the drawn width of every column from the header row a resize handle stands in. */
export const useColumnWidthsMeasure = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();

  return (handle: HTMLElement) => {
    const { centerCols, leftPinnedCols, rightPinnedCols } =
      columnsStore.get().pinnedColumnPartition;

    return measureColumnWidths<TData>({
      columnKeys: [...leftPinnedCols, ...centerCols, ...rightPinnedCols].map(
        ({ key }): DataKey<TData> => key,
      ),
      handle,
    });
  };
};
