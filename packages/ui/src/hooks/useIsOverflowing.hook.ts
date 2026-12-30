import type { RefObject } from 'react';

import { useEffect, useState } from 'react';

type UseIsOverflowingArgs = {
  readonly ref: RefObject<HTMLElement | null>;
};

type WatchOverflowArgs = {
  readonly element: HTMLElement;
  readonly onMeasure: (isOverflowing: boolean) => void;
};

/** Watches the children too: a box of a fixed height keeps its size when its content grows. */
const watchOverflow = ({ element, onMeasure }: WatchOverflowArgs) => {
  const measure = () => {
    // Without its tab stop, an element that has the focus would lose it.
    if (document.activeElement === element) return;

    onMeasure(element.scrollHeight > element.clientHeight);
  };

  const sizes = new ResizeObserver(measure);

  const observeSizes = () => {
    sizes.disconnect();

    for (const target of [element, ...element.children]) sizes.observe(target);
  };

  const content = new MutationObserver(observeSizes);

  observeSizes();
  content.observe(element, { childList: true });
  element.addEventListener('blur', measure);

  return () => {
    sizes.disconnect();
    content.disconnect();
    element.removeEventListener('blur', measure);
  };
};

export const useIsOverflowing = ({ ref }: UseIsOverflowingArgs) => {
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const element = ref.current;

    if (!element || typeof ResizeObserver === 'undefined') return;

    return watchOverflow({ element, onMeasure: setIsOverflowing });
  }, [ref]);

  return isOverflowing;
};
