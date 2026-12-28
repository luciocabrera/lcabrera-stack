import type { RefObject } from 'react';

import { useEffect } from 'react';

import { useClickOutside } from '#ui/hooks/useClickOutside.hook';
import { isFocusInOtherDialog } from '#ui/utils/isFocusInOtherDialog.util';

type UseDismissMenuArgs = {
  readonly isOpen: boolean;
  readonly onDismiss: () => void;
  readonly ref: RefObject<HTMLElement | null>;
};

export const useDismissMenu = ({
  isOpen,
  onDismiss,
  ref,
}: UseDismissMenuArgs) => {
  useClickOutside({ onClickOutside: onDismiss, ref });

  useEffect(() => {
    if (!isOpen) return;

    const handleFocusIn = (event: FocusEvent) => {
      if (!ref.current?.contains(event.target as Node)) onDismiss();
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || isFocusInOtherDialog(ref.current)) return;

      onDismiss();
      ref.current?.querySelector('button')?.focus();
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onDismiss, ref]);
};
