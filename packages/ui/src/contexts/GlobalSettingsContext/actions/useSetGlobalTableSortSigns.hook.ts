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
    const others = Object.entries(
      settingsStore.get().tableDisplay.sortSigns ?? {},
    ).filter(([savedKey]) => savedKey !== key);

    setGlobalTableDisplayPreferences({
      sortSigns: Object.fromEntries(
        isShown ? others : [...others, [key, 'hidden'] as const],
      ),
    });
  };
};
