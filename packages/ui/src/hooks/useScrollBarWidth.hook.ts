import type { RefObject } from 'react';

import { useState } from 'react';

import { useResizeObserver } from '#ui/hooks/useResizeObserver.hook';

type UseScrollBarWidthArgs = {
  readonly isEnabled: boolean;
  readonly ref: RefObject<HTMLElement | null>;
};

const readBarWidth = (element: HTMLElement) => {
  const { scrollbarGutter } = getComputedStyle(element);
  const sides = scrollbarGutter.includes('both-edges') ? 2 : 1;

  return (element.offsetWidth - element.clientWidth) / sides;
};

export const useScrollBarWidth = ({
  isEnabled,
  ref,
}: UseScrollBarWidthArgs) => {
  const [barWidth, setBarWidth] = useState<number>();

  const getTarget = () => (isEnabled ? ref.current : undefined);
  const onMeasure = (element: HTMLElement) => {
    if (
      barWidth === undefined &&
      element.scrollHeight <= element.clientHeight
    ) {
      return;
    }

    setBarWidth(readBarWidth(element));
  };

  useResizeObserver({ getTarget, onMeasure });

  return isEnabled ? barWidth : undefined;
};
