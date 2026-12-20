import type { RefObject } from 'react';

import { useState } from 'react';

import { useResizeObserver } from '#ui/hooks';

type UseTableHeaderHeightArgs = {
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly isEnabled?: boolean;
};

export const useTableHeaderHeight = ({
  containerRef,
  isEnabled = true,
}: UseTableHeaderHeightArgs) => {
  const [headerHeight, setHeaderHeight] = useState(0);

  useResizeObserver({
    getTarget: () =>
      isEnabled
        ? containerRef.current?.querySelector<HTMLElement>('thead')
        : undefined,
    onMeasure: (header) => {
      setHeaderHeight(header.offsetHeight);
    },
  });

  return headerHeight;
};
