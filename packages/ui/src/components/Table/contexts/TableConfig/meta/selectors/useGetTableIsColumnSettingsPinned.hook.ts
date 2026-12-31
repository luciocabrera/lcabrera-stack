import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { isPanelPinned } from '#ui/components/Table/utils/isPanelPinned.util';

export const useGetTableIsColumnSettingsPinned = () =>
  useMetaStore<boolean>((state) =>
    isPanelPinned({
      isPinSaved: state.isColumnSettingsPinned,
      room: state.pinnedPanelRoom,
    }),
  );
