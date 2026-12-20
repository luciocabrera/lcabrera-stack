import type { RefObject } from 'react';

import { useEffect } from 'react';

import { useGetActiveIndex } from '../../contexts/list/selectors';
import { resolveActiveScrollTop } from '../../utils/resolveActiveScrollTop.util';
import { ITEM_HEIGHT } from '../../VirtualList.constants';

type UseScrollActiveIntoViewArgs = {
  readonly containerHeight: number;
  readonly scrollContainerRef: RefObject<HTMLDivElement | null>;
};

export const useScrollActiveIntoView = ({
  containerHeight,
  scrollContainerRef,
}: UseScrollActiveIntoViewArgs) => {
  const activeIndex = useGetActiveIndex();

  useEffect(() => {
    const container = scrollContainerRef.current;

    if (container === null || activeIndex < 0) return;

    container.scrollTop = resolveActiveScrollTop({
      activeIndex,
      containerHeight,
      itemHeight: ITEM_HEIGHT,
      scrollTop: container.scrollTop,
    });
  }, [activeIndex, containerHeight, scrollContainerRef]);
};
