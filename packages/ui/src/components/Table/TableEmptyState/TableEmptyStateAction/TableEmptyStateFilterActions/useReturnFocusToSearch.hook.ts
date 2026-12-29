import type { RefObject } from 'react';

import { use, useLayoutEffect } from 'react';

import { TableWrapperContext } from '#ui/components/Table/contexts/TableWrapper/TableWrapperContext.context';

import { focusSearchBox } from './focusSearchBox.service';

type UseReturnFocusToSearchArgs = {
  readonly containerRef: RefObject<HTMLElement | null>;
};

export const useReturnFocusToSearch = ({
  containerRef,
}: UseReturnFocusToSearchArgs) => {
  const wrapperRef = use(TableWrapperContext)?.wrapperRef;

  useLayoutEffect(() => {
    const container = containerRef.current;

    return () => {
      if (container?.contains(document.activeElement) === true)
        focusSearchBox(wrapperRef);
    };
  }, [containerRef, wrapperRef]);
};
