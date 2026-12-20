import { useSelectMetaStore } from '../useSelectMetaStore.hook';

export const useGetHasOwnLabel = () =>
  useSelectMetaStore<boolean>((state) => state.hasOwnLabel);
