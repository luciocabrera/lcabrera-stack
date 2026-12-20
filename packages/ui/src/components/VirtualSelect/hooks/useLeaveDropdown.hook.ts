import type { RefObject } from 'react';

import { useEffect } from 'react';

type UseLeaveDropdownArgs = {
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly isOpen: boolean;
  readonly onEscape: () => void;
  readonly onFocusOutside: () => void;
};

export const useLeaveDropdown = ({
  containerRef,
  isOpen,
  onEscape,
  onFocusOutside,
}: UseLeaveDropdownArgs) => {
  useEffect(() => {
    const container = containerRef.current;

    if (!isOpen || container === null) return;

    const handleFocusOut = ({ relatedTarget }: FocusEvent) => {
      if (relatedTarget instanceof Node && !container.contains(relatedTarget)) {
        onFocusOutside();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.isComposing) return;

      event.preventDefault();
      event.stopPropagation();
      onEscape();
    };

    container.addEventListener('focusout', handleFocusOut);
    container.addEventListener('keydown', handleKeyDown);

    return () => {
      container.removeEventListener('focusout', handleFocusOut);
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [containerRef, isOpen, onEscape, onFocusOutside]);
};
