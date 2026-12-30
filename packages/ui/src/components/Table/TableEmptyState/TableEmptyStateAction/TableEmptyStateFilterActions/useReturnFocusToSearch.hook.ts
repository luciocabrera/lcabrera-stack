import type { RefObject } from 'react';

import { useLayoutEffect } from 'react';

import { focusSearchOrTable } from './focusSearchOrTable.service';

type UseReturnFocusToSearchArgs = {
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly wrapperRef: RefObject<HTMLElement | null>;
};

export const useReturnFocusToSearch = ({
  containerRef,
  wrapperRef,
}: UseReturnFocusToSearchArgs) => {
  useLayoutEffect(() => {
    const container = containerRef.current;

    return () => {
      if (container?.contains(document.activeElement) === true)
        focusSearchOrTable(wrapperRef);
    };
  }, [containerRef, wrapperRef]);
};
