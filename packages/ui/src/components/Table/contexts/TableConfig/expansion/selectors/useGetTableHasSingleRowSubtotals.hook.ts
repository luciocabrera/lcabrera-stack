import { useExpansionStore } from '#ui/components/Table/contexts/TableConfig/expansion/useExpansionStore.hook';

export const useGetTableHasSingleRowSubtotals = () =>
  useExpansionStore((state) => state.hasSingleRowSubtotals);
