import { useGetContentMode } from '../../contexts/data/selectors';
import {
  useGetActiveIndex,
  useGetListboxId,
} from '../../contexts/list/selectors';
import { getOptionId } from '../../utils/getOptionId.util';

export const useSearchComboboxProps = () => {
  const activeIndex = useGetActiveIndex();
  const contentMode = useGetContentMode();
  const listboxId = useGetListboxId();

  const hasOptions = contentMode === 'list';

  return {
    'aria-activedescendant':
      hasOptions && activeIndex >= 0
        ? getOptionId({ index: activeIndex, listboxId })
        : undefined,
    'aria-autocomplete': 'list',
    'aria-controls': hasOptions ? listboxId : undefined,
    'aria-expanded': hasOptions,
    role: 'combobox',
  } as const;
};
