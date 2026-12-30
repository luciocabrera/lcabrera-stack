import { useLayoutEffect, useRef } from 'react';

import type {
  ColumnSizingState,
  DataKey,
} from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';

import { useGetColumnSizing } from '../selectors/useGetColumnSizing.hook';
import { usePersistColumnSizingAction } from './hooks/usePersistColumnSizingAction.hook';
import { replaceColumnSizing } from './utils/replaceColumnSizing.util';
import { resolveResetSizing } from './utils/resolveResetSizing.util';

type ResetColumnSizingArgs<TData> = {
  readonly columnKey: DataKey<TData>;
  readonly measureWidths: () => ColumnSizingState<TData>;
};

/** Gives a column of a static table its first width back. That width comes from the browser, so the table is drawn once without any stored width, and measured before it is painted. */
export const useResetColumnSizing = <TData>() => {
  const { columnsStore } = useTableConfigContextValue<TData>();
  const persistColumnSizing = usePersistColumnSizingAction<TData>();
  // Draws the handle again after every change of a width, so the effect below also runs when its own column had none.
  useGetColumnSizing<TData>();

  const finishResetRef = useRef<(() => void) | undefined>(undefined);

  useLayoutEffect(() => {
    const finishReset = finishResetRef.current;

    finishResetRef.current = undefined;
    finishReset?.();
  });

  return ({ columnKey, measureWidths }: ResetColumnSizingArgs<TData>) => {
    const { columnSizing } = columnsStore.get();

    finishResetRef.current = () => {
      replaceColumnSizing<TData>({
        columnSizing: resolveResetSizing<TData>({
          columnKey,
          columnSizing,
          firstWidths: measureWidths(),
        }),
        columnsStore,
      });
      persistColumnSizing();
    };

    replaceColumnSizing<TData>({
      columnSizing: {} as ColumnSizingState<TData>,
      columnsStore,
    });
  };
};
