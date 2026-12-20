import { useState } from 'react';

import type { ToggleDropdownArgs } from '../contexts/VirtualSelectContext.types';

type UseVirtualSelectDropdownArgs = {
  readonly isAlwaysOpen: boolean;
  readonly isInert: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
};

export const useVirtualSelectDropdown = ({
  isAlwaysOpen,
  isInert,
  onOpenChange,
}: UseVirtualSelectDropdownArgs) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isOpenedByTouch, setIsOpenedByTouch] = useState(false);

  const closeDropdown = () => {
    setIsOpen(false);
    onOpenChange?.(false);
  };

  const toggleDropdown = ({ isTouch = false }: ToggleDropdownArgs = {}) => {
    if (isInert) return;
    const isNowOpen = !isOpen;

    setIsOpen(isNowOpen);
    setIsOpenedByTouch(isTouch);
    onOpenChange?.(isNowOpen);
  };

  return {
    closeDropdown,
    isListVisible: isAlwaysOpen || isOpen,
    isOpen,
    isOpenedByTouch,
    toggleDropdown,
  };
};
