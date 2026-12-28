import type { TableViewMode } from '#ui/components/Table/Table.types';

import { useGlobalSettingsContextValue } from '../useGlobalSettingsContextValue.hook';
import { useSetGlobalTableDisplayPreferences } from './useSetGlobalTableDisplayPreferences.hook';

type SetGlobalTableViewArgs = {
  readonly key: string;
  /** `undefined` forgets the choice, so the table goes back to its own `viewMode`. */
  readonly view: TableViewMode | undefined;
};

export const useSetGlobalTableView = () => {
  const { settingsStore } = useGlobalSettingsContextValue();
  const setGlobalTableDisplayPreferences =
    useSetGlobalTableDisplayPreferences();

  return ({ key, view }: SetGlobalTableViewArgs) => {
    const others = Object.entries(
      settingsStore.get()?.tableDisplay.views ?? {},
    ).filter(([savedKey]) => savedKey !== key);

    setGlobalTableDisplayPreferences({
      views: Object.fromEntries(
        view === undefined ? others : [...others, [key, view]],
      ),
    });
  };
};
