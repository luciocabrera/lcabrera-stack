import type { GlobalNavigationCollapsedPreference } from '#ui/types/globalSettings.types';

import { useGlobalSettingsContextValue } from '../useGlobalSettingsContextValue.hook';
import { useSetGlobalNavigationPreferences } from './useSetGlobalNavigationPreferences.hook';

type SetGlobalNavigationGroupFoldArgs = {
  readonly fold: GlobalNavigationCollapsedPreference;
  readonly groupId: string;
};

export const useSetGlobalNavigationGroupFold = () => {
  const { settingsStore } = useGlobalSettingsContextValue();
  const setGlobalNavigationPreferences = useSetGlobalNavigationPreferences();

  return ({ fold, groupId }: SetGlobalNavigationGroupFoldArgs) => {
    setGlobalNavigationPreferences({
      groups: {
        ...settingsStore.get()?.navigation.groups,
        [groupId]: fold,
      },
    });
  };
};
