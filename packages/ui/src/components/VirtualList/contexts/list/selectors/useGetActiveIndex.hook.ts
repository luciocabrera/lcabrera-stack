import { useListStore } from '../useListStore.hook';

export const useGetActiveIndex = () =>
  useListStore<number>((state) => state.activeIndex);
