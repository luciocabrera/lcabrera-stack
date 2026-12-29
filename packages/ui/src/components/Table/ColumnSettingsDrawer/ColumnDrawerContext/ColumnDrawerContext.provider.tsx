import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useAppliedFiltersChange } from '#ui/components/Table/hooks/useAppliedFiltersChange.hook';
import { isSameFilter } from '#ui/components/Table/utils/rebaseColumnFilters.util';
import { useStore } from '#ui/hooks';

import type {
  ColumnDrawerProviderProps,
  ColumnDrawerState,
} from './ColumnDrawerContext.types';

import { useGetTableColumnSelectedKey } from '../../contexts/TableConfig/meta/selectors';
import { ColumnDrawerContext } from './ColumnDrawerContext.context';
import { getTableColumnDrawerState } from './utils';

export const ColumnDrawerProvider = ({
  children,
}: ColumnDrawerProviderProps) => {
  const { columnsStore } = useTableConfigContextValue();
  const columnKey = useGetTableColumnSelectedKey();
  const columnsState = columnsStore.get();
  const initialState: ColumnDrawerState<Record<string, unknown>> =
    getTableColumnDrawerState({
      columnKey: columnKey ?? '',
      columnsState,
    });

  const columnStore =
    useStore<ColumnDrawerState<Record<string, unknown>>>(initialState);

  useAppliedFiltersChange(({ applied, next }) => {
    const { columnFilter, columnKey: draftKey } = columnStore.get();

    if (isSameFilter({ filter: columnFilter, other: applied[draftKey] })) {
      columnStore.set({ columnFilter: next[draftKey] });
    }
  });

  return (
    <ColumnDrawerContext value={{ columnStore }}>
      {children}
    </ColumnDrawerContext>
  );
};
