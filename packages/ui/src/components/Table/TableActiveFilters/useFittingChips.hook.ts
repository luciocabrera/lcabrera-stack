import type { RefObject } from 'react';

import { useLayoutEffect, useState } from 'react';

import { countFittingChips } from './utils/countFittingChips.util';
import { readChipWidth } from './utils/readChipWidth.util';
import { readContentWidth } from './utils/readContentWidth.util';

const GAP = 8;
const LEAST_WIDTH = 96;
const MORE_WIDTH = 56;

type UseFittingChipsArgs = {
  readonly lineRef: RefObject<HTMLElement | null>;
  readonly names: string;
};

export const useFittingChips = ({ lineRef, names }: UseFittingChipsArgs) => {
  const [count, setCount] = useState(Number.POSITIVE_INFINITY);

  useLayoutEffect(() => {
    const line = lineRef.current;

    if (names === '' || line === null || typeof ResizeObserver === 'undefined')
      return;

    const fixed = [
      ...line.querySelectorAll<HTMLElement>(':scope > [data-fixed]'),
    ];
    const measure = () => {
      if (line.clientWidth === 0) return;

      const taken = fixed
        .map(({ offsetWidth }) => offsetWidth)
        .filter((width) => width !== 0)
        .reduce((sum, width) => sum + width + GAP, 0);
      const widths = [
        ...line.querySelectorAll<HTMLElement>('[data-chip="filter"]'),
      ].map((chip) => readChipWidth(chip));

      setCount(
        countFittingChips({
          available: readContentWidth(line) - taken,
          gap: GAP,
          leastWidth: LEAST_WIDTH,
          moreWidth: MORE_WIDTH,
          widths,
        }),
      );
    };

    measure();

    const observer = new ResizeObserver(measure);
    for (const element of [line, ...fixed]) observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [lineRef, names]);

  return count;
};
