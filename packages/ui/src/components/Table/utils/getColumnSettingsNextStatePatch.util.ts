import type { TableMetaState } from '#ui/components/Table/Table.types';

import { getIsTableSettingsOpen } from './getIsTableSettingsOpen.util';
import { isPanelPinned } from './isPanelPinned.util';

type GetColumnSettingsNextStatePatchArgs = {
  readonly metaState?: Partial<TableMetaState>;
};

export const getColumnSettingsNextStatePatch = ({
  metaState,
}: GetColumnSettingsNextStatePatchArgs) => {
  if (
    isPanelPinned({
      isPinSaved: metaState?.isColumnSettingsPinned,
      room: metaState?.pinnedPanelRoom,
    })
  ) {
    return {
      isColumnSettingsOpen: true,
    };
  }

  return {
    isColumnSettingsOpen: false,
    isTableSettingsOpen: getIsTableSettingsOpen({ metaState }),
    wasTableSettingsOpenBeforeColumnSettings: false,
  };
};
