import type { RefObject } from 'react';

import { useEffect } from 'react';

const DISABLED_CONTROL =
  'button:disabled, input:disabled, select:disabled, textarea:disabled';

type UseClickOutsideArgs = {
  readonly onClickOutside: () => void;
  readonly ref: RefObject<HTMLElement | null>;
};

export const useClickOutside = ({
  onClickOutside,
  ref,
}: UseClickOutsideArgs) => {
  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClickOutside();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest(DISABLED_CONTROL)
      ) {
        handleMouseDown(event);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [onClickOutside, ref]);
};
