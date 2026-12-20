import { useSelectMetaStore } from '../useSelectMetaStore.hook';

export const useGetTriggerId = () =>
  useSelectMetaStore<string | undefined>((state) => state.triggerId);
