import type { RefObject } from 'react';

import { useRestorableVirtualization } from './useRestorableVirtualization.hook';

type UseVirtualizationArgs = {
  readonly containerRef: RefObject<HTMLElement | null | undefined>;
  readonly defaultContainerHeight?: number;
  readonly itemHeight: number;
  readonly overscan?: number;
  readonly totalItems: number;
};

export const useVirtualization = ({
  containerRef,
  defaultContainerHeight,
  itemHeight,
  overscan,
  totalItems,
}: UseVirtualizationArgs) =>
  useRestorableVirtualization({
    containerRef,
    defaultContainerHeight,
    itemHeight,
    overscan,
    totalItems,
  });
