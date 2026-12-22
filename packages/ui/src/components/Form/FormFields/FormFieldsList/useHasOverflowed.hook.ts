import type { RefObject } from 'react';

import { useState } from 'react';

import { useResizeObserver } from '#ui/hooks/useResizeObserver.hook';

type UseHasOverflowedArgs = {
  readonly ref: RefObject<HTMLElement | null>;
};

export const useHasOverflowed = ({ ref }: UseHasOverflowedArgs) => {
  const [hasOverflowed, setHasOverflowed] = useState(false);

  const getTarget = () => ref.current;
  const onMeasure = (element: HTMLElement) => {
    if (element.scrollHeight > element.clientHeight) setHasOverflowed(true);
  };

  useResizeObserver({ getTarget, onMeasure });

  return hasOverflowed;
};
