import { withTableChoice } from '#ui/utils/globalSettings/withTableChoice.util';

import { useGlobalSettingsContextValue } from '../useGlobalSettingsContextValue.hook';
import { useSetGlobalTableDisplayPreferences } from './useSetGlobalTableDisplayPreferences.hook';

type SetGlobalTableSortSignsArgs = {
  readonly isShown: boolean;
  readonly key: string;
};

export const useSetGlobalTableSortSigns = () => {
  const { settingsStore } = useGlobalSettingsContextValue();
  const setGlobalTableDisplayPreferences =
    useSetGlobalTableDisplayPreferences();

  return ({ isShown, key }: SetGlobalTableSortSignsArgs) => {
    setGlobalTableDisplayPreferences({
      sortSigns: withTableChoice<'hidden'>({
        choice: isShown ? undefined : 'hidden',
        key,
        saved: settingsStore.get().tableDisplay.sortSigns,
      }),
    });
  };
};
