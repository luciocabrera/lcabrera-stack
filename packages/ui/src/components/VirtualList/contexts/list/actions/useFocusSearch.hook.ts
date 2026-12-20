import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';

export const useFocusSearch = () => {
  const { searchInputRef } = useVirtualListContextValue();

  return () => {
    searchInputRef.current?.focus({ preventScroll: true });
  };
};
