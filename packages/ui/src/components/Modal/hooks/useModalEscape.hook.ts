/**
 * Hands Escape to `onClose` before the browser acts on it. Left to the browser,
 * a second Escape without a click or a key in between closes the dialog, and
 * any dialog open under it, without asking. Listening on `window` lets everything
 * inside the dialog handle or prevent the key first, and an open popover keeps
 * its own Escape (ADR-205).
 */
import type { RefObject } from 'react';

import { useEffect, useEffectEvent } from 'react';

type UseModalEscapeArgs = {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly isOpen: boolean;
  readonly onClose: () => void;
};

const DISMISSIBLE_POPOVER = '[popover]:not([popover="manual"]):popover-open';

export const useModalEscape = ({
  dialogRef,
  isOpen,
  onClose,
}: UseModalEscapeArgs) => {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) {
      return;
    }

    const owner =
      event.target instanceof Element && event.target.closest('dialog');

    if (
      !owner ||
      owner !== dialogRef.current ||
      owner.querySelector(DISMISSIBLE_POPOVER)
    ) {
      return;
    }

    event.preventDefault();
    onClose();
  });

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      onKeyDown(event);
    };

    globalThis.addEventListener('keydown', handleKeyDown);

    return () => {
      globalThis.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);
};
