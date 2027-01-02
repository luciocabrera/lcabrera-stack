import type { ColumnSizingState } from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';

import { usePersistColumnSizingAction } from './hooks/usePersistColumnSizingAction.hook';
import { replaceColumnSizing } from './utils/replaceColumnSizing.util';

/** Gives every column its first width back. */
export const useClearColumnSizing = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();
  const persistColumnSizing = usePersistColumnSizingAction<TData>();

  return () => {
    replaceColumnSizing<TData>({
      columnSizing: {} as ColumnSizingState<TData>,
      columnsStore,
    });
    persistColumnSizing();
  };
};
