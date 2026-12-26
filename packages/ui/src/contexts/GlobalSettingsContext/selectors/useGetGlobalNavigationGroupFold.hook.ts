import { useGlobalSettingsStore } from '../useGlobalSettingsStore.hook';

export const useGetGlobalNavigationGroupFold = (groupId: string) => {
  return useGlobalSettingsStore((state) => state.navigation.groups?.[groupId]);
};
