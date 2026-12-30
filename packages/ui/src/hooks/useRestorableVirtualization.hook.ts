import type { RefObject } from 'react';

import { useEffect, useState } from 'react';

import {
  DEFAULT_CONTAINER_HEIGHT,
  DEFAULT_ROW_OVERSCAN,
} from '#ui/constants/virtualization.constants';
import {
  getVerticalVirtualizationWindow,
  setupObservedContainer,
} from '#ui/hooks/utils';

export type RestoredScroll = {
  readonly top: number;
};

type UseRestorableVirtualizationArgs = {
  readonly containerRef: RefObject<HTMLElement | null | undefined>;
  readonly defaultContainerHeight?: number;
  readonly itemHeight: number;
  readonly overscan?: number;
  readonly restoredScroll?: RestoredScroll;
  readonly totalItems: number;
};

export const useRestorableVirtualization = ({
  containerRef,
  defaultContainerHeight = DEFAULT_CONTAINER_HEIGHT,
  itemHeight,
  overscan = DEFAULT_ROW_OVERSCAN,
  restoredScroll,
  totalItems,
}: UseRestorableVirtualizationArgs) => {
  const [scrollTop, setScrollTop] = useState(0);
  const [drawnScroll, setDrawnScroll] = useState(restoredScroll);
  const [containerHeight, setContainerHeight] = useState(
    defaultContainerHeight,
  );

  if (restoredScroll && restoredScroll !== drawnScroll) {
    setDrawnScroll(restoredScroll);
    setScrollTop(restoredScroll.top);
  }

  const {
    bottomSpacerHeight,
    endIndex,
    offsetY,
    startIndex,
    totalHeight,
    visibleCount,
  } = getVerticalVirtualizationWindow({
    containerHeight,
    itemHeight,
    overscan,
    scrollTop,
    totalItems,
  });

  useEffect(() => {
    const container = containerRef.current;

    const updateHeight = () => {
      const measured = container?.offsetHeight ?? 0;
      if (measured > 0) {
        setContainerHeight(measured);
      }
    };

    return setupObservedContainer({
      container,
      onMeasure: updateHeight,
      readScroll: () => container?.scrollTop ?? 0,
      setScroll: setScrollTop,
    });
  }, [containerRef]);

  return {
    bottomSpacerHeight,
    containerHeight,
    endIndex,
    offsetY,
    startIndex,
    totalHeight,
    visibleCount,
  };
};
