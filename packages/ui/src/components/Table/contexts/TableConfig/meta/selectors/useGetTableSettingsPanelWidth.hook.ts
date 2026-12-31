import { useMetaStore } from '#ui/components/Table/contexts/TableConfig/meta/useMetaStore.hook';
import { resolveSettingsPanelWidth } from '#ui/components/Table/utils/resolveSettingsPanelWidth.util';

type UseGetTableSettingsPanelWidthArgs = {
  readonly isPinned: boolean;
};

export const useGetTableSettingsPanelWidth = ({
  isPinned,
}: UseGetTableSettingsPanelWidthArgs) =>
  useMetaStore<number | undefined>((state) =>
    resolveSettingsPanelWidth({
      room: isPinned ? state.pinnedPanelRoom : undefined,
      width: state.settingsPanelWidth,
    }),
  );
