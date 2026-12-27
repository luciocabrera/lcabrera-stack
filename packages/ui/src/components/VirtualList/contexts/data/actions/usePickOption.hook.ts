import type { SelectFilter } from '#ui/types/filterOperators.types';

import { useVirtualListContextValue } from '../../useVirtualListContextValue.hook';
import { useToggleOption } from './useToggleOption.hook';

export const usePickOption = () => {
  const { dataStore, listStore, onChange } = useVirtualListContextValue();
  const toggleOption = useToggleOption();

  return (option: string) => {
    const { hasCheckboxes } = listStore.get();
    const { selectedValues } = dataStore.get();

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
