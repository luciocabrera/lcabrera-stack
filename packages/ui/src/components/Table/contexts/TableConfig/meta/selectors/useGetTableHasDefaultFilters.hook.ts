import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';

export const useGetTableHasDefaultFilters = () =>
  useMetaStore((state) => state.hasDefaultFilters === true);
