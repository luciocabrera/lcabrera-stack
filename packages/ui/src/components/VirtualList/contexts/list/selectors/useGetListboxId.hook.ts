import { useListStore } from '../useListStore.hook';

export const useGetListboxId = () =>
  useListStore<string>((state) => state.listboxId);
