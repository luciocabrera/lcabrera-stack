import type { KeyboardEvent } from 'react';

import { useToggleOption } from '#ui/components/VirtualList/contexts/data/actions';
import { useGetSelectedValues } from '#ui/components/VirtualList/contexts/data/selectors';
import { useFocusSearch } from '#ui/components/VirtualList/contexts/list/actions';

import { useToggleDropdown } from '../../contexts/meta/actions';
import { useGetIsOpen, useGetMode } from '../../contexts/meta/selectors';
import { resolveTriggerKeyAction } from '../utils';

export const useTriggerKeyDown = () => {
  const isOpen = useGetIsOpen();
  const mode = useGetMode();
  const [selectedLabel] = useGetSelectedValues();
  const focusSearch = useFocusSearch();
  const toggleDropdown = useToggleDropdown();
  const toggleOption = useToggleOption();

  return (event: KeyboardEvent<HTMLElement>) => {
    const { currentTarget, key, target } = event;

    if (target !== currentTarget) return;

    const action = resolveTriggerKeyAction({
      hasClearableValue: mode === 'single' && selectedLabel !== undefined,
      isNativeButton: currentTarget instanceof HTMLButtonElement,
      isOpen,
      key,
    });

    if (action === undefined) return;

    event.preventDefault();

    if (action === 'toggle') {
      toggleDropdown();
    } else if (action === 'focusSearch') {
      focusSearch();
    } else if (selectedLabel !== undefined) {
      toggleOption(selectedLabel);
    }
  };
};
