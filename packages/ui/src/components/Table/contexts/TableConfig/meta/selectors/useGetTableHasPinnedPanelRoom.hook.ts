import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';

export const useGetTableHasPinnedPanelRoom = () =>
  useMetaStore<boolean>((state) => state.pinnedPanelRoom !== 0);
