import type { SelectFilter } from '#ui/types/filterOperators.types';

import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';
import { useToggleOption } from './useToggleOption.hook';
import { useToggleSelectAll } from './useToggleSelectAll.hook';

export const usePickActiveOption = () => {
  const { dataStore, listStore, onChange } = useVirtualListContextValue();
  const toggleOption = useToggleOption();
  const toggleSelectAll = useToggleSelectAll();

  return () => {
    const { activeIndex, hasCheckboxes } = listStore.get();
    const {
      filteredOptions,
      isLoading,
      isLoadingMore,
      selectedValues,
      shouldShowSelectAll,
    } = dataStore.get();

    if (isLoading || isLoadingMore) return;

    if (shouldShowSelectAll && activeIndex === 0) {
      toggleSelectAll();
      return;
    }

    const option =
      filteredOptions[shouldShowSelectAll ? activeIndex - 1 : activeIndex];

    if (option === undefined) return;

    if (!hasCheckboxes && selectedValues.includes(option)) {
      const filter: SelectFilter = {
        type: 'select',
        values: [...selectedValues],
      };

      onChange(filter);
      return;
    }

    toggleOption(option);
  };
};
