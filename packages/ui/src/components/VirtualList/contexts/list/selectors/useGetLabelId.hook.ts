import { useListStore } from '../useListStore.hook';

export const useGetLabelId = () =>
  useListStore<string | undefined>((state) => state.labelId);
