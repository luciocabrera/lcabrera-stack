import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';

export const useSetActiveIndex = () => {
  const { listStore } = useVirtualListContextValue();

  return (activeIndex: number) => {
    listStore.set({ activeIndex });
  };
};
