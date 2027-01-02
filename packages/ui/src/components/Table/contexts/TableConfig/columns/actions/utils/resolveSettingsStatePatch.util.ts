import type {
  TableDensityPatch,
  TableMetaState,
} from '#ui/components/Table/Table.types';

import { isPanelPinned } from '#ui/components/Table/utils/isPanelPinned.util';

type ResolveSettingsStatePatchArgs = {
  readonly densityPatch: TableDensityPatch | undefined;
  readonly metaState: Partial<TableMetaState> | undefined;
};

export const resolveSettingsStatePatch = ({
  densityPatch = {},
  metaState,
}: ResolveSettingsStatePatchArgs) => {
  const isClosesSettings = !isPanelPinned({
    isPinSaved: metaState?.isTableSettingsPinned,
    room: metaState?.pinnedPanelRoom,
  });
  const closePatch = isClosesSettings
    ? { isTableSettingsOpen: false as const }
    : {};

  return {
    closesSettings: isClosesSettings,
    hasDensityChanged:
      'density' in densityPatch ||
      'headerDensity' in densityPatch ||
      'titleDensity' in densityPatch,
    nextStatePatch: { ...closePatch, ...densityPatch },
  };
};
