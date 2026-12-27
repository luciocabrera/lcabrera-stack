import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';
import { usePickOption } from './usePickOption.hook';
import { useToggleSelectAll } from './useToggleSelectAll.hook';

export const usePickActiveOption = () => {
  const { dataStore, listStore } = useVirtualListContextValue();
  const pickOption = usePickOption();
  const toggleSelectAll = useToggleSelectAll();

  return () => {
    const { activeIndex } = listStore.get();
    const { filteredOptions, isLoading, isLoadingMore, shouldShowSelectAll } =
      dataStore.get();

    if (isLoading || isLoadingMore) return;

    if (shouldShowSelectAll && activeIndex === 0) {
      toggleSelectAll();
      return;
    }

    const option =
      filteredOptions[shouldShowSelectAll ? activeIndex - 1 : activeIndex];

    if (option === undefined) return;

    pickOption(option);
  };
};
