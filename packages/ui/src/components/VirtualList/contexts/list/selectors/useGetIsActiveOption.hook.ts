import { useListStore } from '../useListStore.hook';

export const useGetIsActiveOption = (index: number) =>
  useListStore<boolean>((state) => state.activeIndex === index);
