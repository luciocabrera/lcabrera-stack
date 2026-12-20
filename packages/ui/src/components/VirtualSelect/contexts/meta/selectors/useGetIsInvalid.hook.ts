import { useSelectMetaStore } from '../useSelectMetaStore.hook';

export const useGetIsInvalid = () =>
  useSelectMetaStore<boolean | undefined>((state) => state.isInvalid);
