import type { OptionAvatar } from '../../../VirtualList.types';

import { useListStore } from '../useListStore.hook';

export const useGetOptionAvatar = (option: string | undefined) =>
  useListStore<OptionAvatar | undefined>((state) =>
    option === undefined ? undefined : state.avatars?.get(option),
  );
