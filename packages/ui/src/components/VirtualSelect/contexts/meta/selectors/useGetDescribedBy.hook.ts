import { useSelectMetaStore } from '../useSelectMetaStore.hook';

export const useGetDescribedBy = () =>
  useSelectMetaStore<string | undefined>((state) => state.describedBy);
