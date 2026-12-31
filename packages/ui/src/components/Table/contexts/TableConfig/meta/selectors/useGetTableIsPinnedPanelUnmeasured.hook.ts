import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';

export const useGetTableIsPinnedPanelUnmeasured = () =>
  useMetaStore<boolean>(
    (state) =>
      state.pinnedPanelRoom === undefined &&
      ((state.isTableSettingsOpen && state.isTableSettingsPinned) ||
        (state.isColumnSettingsOpen && state.isColumnSettingsPinned)),
  );
