import type { TableViewMode } from '#ui/components/Table/Table.types';

import { withTableChoice } from '#ui/utils/globalSettings/withTableChoice.util';

import { useGlobalSettingsContextValue } from '../useGlobalSettingsContextValue.hook';
import { useSetGlobalTableDisplayPreferences } from './useSetGlobalTableDisplayPreferences.hook';

type SetGlobalTableViewArgs = {
  readonly key: string;
  readonly view: TableViewMode | undefined;
};

export const useSetGlobalTableView = () => {
  const { settingsStore } = useGlobalSettingsContextValue();
  const setGlobalTableDisplayPreferences =
    useSetGlobalTableDisplayPreferences();

  return ({ key, view }: SetGlobalTableViewArgs) => {
    setGlobalTableDisplayPreferences({
      views: withTableChoice({
        choice: view,
        key,
        saved: settingsStore.get().tableDisplay.views,
      }),
    });
  };
};
