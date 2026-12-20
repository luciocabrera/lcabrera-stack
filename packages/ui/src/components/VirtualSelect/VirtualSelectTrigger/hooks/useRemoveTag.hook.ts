import { useEffect, useRef } from 'react';

import { useToggleOption } from '#ui/components/VirtualList/contexts/data/actions';
import { useGetSelectedValues } from '#ui/components/VirtualList/contexts/data/selectors';

import { useVirtualSelectTriggerRef } from '../../contexts/useVirtualSelectTriggerRef.hook';

export const useRemoveTag = () => {
  const removedLabelRef = useRef<string>(undefined);
  const selectedLabels = useGetSelectedValues();
  const toggleOption = useToggleOption();
  const triggerRef = useVirtualSelectTriggerRef();

  useEffect(() => {
    const removedLabel = removedLabelRef.current;

    if (removedLabel === undefined || selectedLabels.includes(removedLabel)) {
      return;
    }

    removedLabelRef.current = undefined;
    triggerRef.current?.focus({ preventScroll: true });
  }, [selectedLabels, triggerRef]);

  return (label: string) => {
    removedLabelRef.current = label;
    toggleOption(label);
  };
};
