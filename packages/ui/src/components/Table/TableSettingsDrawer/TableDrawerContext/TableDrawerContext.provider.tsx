import type { TableGroupingState } from '#ui/components/Table/Table.types';

import { useTableConfigContextValue } from '#ui/components/Table/contexts/TableConfig/useTableConfigContextValue.hook';
import { useAppliedFiltersChange } from '#ui/components/Table/hooks/useAppliedFiltersChange.hook';
import { rebaseColumnFilters } from '#ui/components/Table/utils/rebaseColumnFilters.util';
import { useStore } from '#ui/hooks';

import type {
  TableDrawerChoicesState,
  TableDrawerColumnsState,
  TableDrawerDensityState,
  TableDrawerProviderProps,
  TableDrawerTotalsPlacementState,
} from './TableDrawerContext.types';

import { useGetTableChoices } from '../../hooks/useGetTableChoices.hook';
import { TableDrawerContext } from './TableDrawerContext.context';

export const TableDrawerProvider = ({ children }: TableDrawerProviderProps) => {
  const {
    columnsStore: tableColumnsStore,
    groupingStore: tableGroupingStore,
    metaStore,
  } = useTableConfigContextValue();

  const tableColumnsState = tableColumnsStore.get();
  const grouping = tableGroupingStore.get();
  const {
    columnFilters,
    columnOrder,
    columnPinning,
    columnSizing,
    columnVisibility,
    sorting,
  } = tableColumnsState;

  const columnsStore = useStore<
    TableDrawerColumnsState<Record<string, unknown>>
  >({
    columnFilters,
    columnOrder,
    columnPinning,
    columnSizing,
    columnVisibility,
    sorting,
  });
  const choicesStore = useStore<TableDrawerChoicesState>(useGetTableChoices());
  const groupingStore = useStore<TableGroupingState>(grouping);
  const { density, headerDensity, titleDensity } = metaStore.get();
  const densityStore = useStore<TableDrawerDensityState>({
    density,
    headerDensity,
    titleDensity,
  });
  const totalsPlacementStore = useStore<TableDrawerTotalsPlacementState>({
    totalsPlacement: grouping.totalsPlacement,
  });

  useAppliedFiltersChange((change) => {
    columnsStore.set({
      columnFilters: rebaseColumnFilters({
        ...change,
        draft: columnsStore.get().columnFilters,
      }),
    });
  });

  return (
    <TableDrawerContext
      value={{
        choicesStore,
        columnsStore,
        densityStore,
        groupingStore,
        totalsPlacementStore,
      }}
    >
      {children}
    </TableDrawerContext>
  );
};
