import type { KeyboardEvent } from 'react';

import { usePickActiveOption } from '../../contexts/data/actions';
import { useGetTotalItems } from '../../contexts/data/selectors';
import { useSetActiveIndex } from '../../contexts/list/actions';
import { useGetActiveIndex } from '../../contexts/list/selectors';
import { resolveNextActiveIndex } from '../../utils/resolveNextActiveIndex.util';

export const useSearchKeyDown = () => {
  const activeIndex = useGetActiveIndex();
  const totalItems = useGetTotalItems();
  const pickActiveOption = usePickActiveOption();
  const setActiveIndex = useSetActiveIndex();

  return (event: KeyboardEvent<HTMLInputElement>) => {
    const { altKey, ctrlKey, key, metaKey, shiftKey } = event;
    const { isComposing } = event.nativeEvent;

    if (altKey || ctrlKey || isComposing || metaKey || shiftKey) return;

    if (key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) pickActiveOption();
      return;
    }

    const nextIndex = resolveNextActiveIndex({ activeIndex, key, totalItems });

    if (nextIndex === undefined) return;

    event.preventDefault();
    setActiveIndex(nextIndex);
  };
};
