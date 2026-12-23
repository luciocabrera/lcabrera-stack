import { useListStore } from '../useListStore.hook';

export const useGetShouldShowLoadedCount = () =>
  useListStore<boolean>((state) => state.shouldShowLoadedCount);
