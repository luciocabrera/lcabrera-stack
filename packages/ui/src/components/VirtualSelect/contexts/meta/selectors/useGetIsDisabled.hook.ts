import { useSelectMetaStore } from '../useSelectMetaStore.hook';

export const useGetIsDisabled = () =>
  useSelectMetaStore<boolean>((state) => state.isDisabled);
