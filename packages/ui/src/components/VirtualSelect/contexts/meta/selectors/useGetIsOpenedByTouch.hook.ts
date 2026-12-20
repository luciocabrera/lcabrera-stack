import { useSelectMetaStore } from '../useSelectMetaStore.hook';

export const useGetIsOpenedByTouch = () =>
  useSelectMetaStore<boolean>((state) => state.isOpenedByTouch);
