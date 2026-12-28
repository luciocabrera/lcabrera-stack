import type { OptionAvatar } from '../../../VirtualList.types';

import { useListStore } from '../useListStore.hook';

export const useGetOptionAvatar = (option = '') =>
  useListStore<OptionAvatar | undefined>((state) => state.avatars?.get(option));
