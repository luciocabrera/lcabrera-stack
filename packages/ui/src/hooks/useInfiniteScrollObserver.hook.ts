import type { RefObject } from 'react';

import { useEffect, useRef } from 'react';

type UseInfiniteScrollObserverArgs = {
  readonly isEnabled: boolean;
  readonly onReachEnd: () => void;
  /** The scroll container; without one, whatever scrolls around the sentinel. */
  readonly rootRef?: RefObject<HTMLElement | null>;
  readonly sentinelRef: RefObject<HTMLElement | null>;
  /** `false` when the visible rows are a client-side subset of the loaded data. Has no effect without `rootRef`. */
  readonly shouldFetchToFill?: boolean;
  readonly threshold: number;
};

export const useInfiniteScrollObserver = ({
  isEnabled,
  onReachEnd,
  rootRef,
  sentinelRef,
  shouldFetchToFill = true,
  threshold,
}: UseInfiniteScrollObserverArgs) => {
  const onReachEndRef = useRef(onReachEnd);

  useEffect(() => {
    onReachEndRef.current = onReachEnd;
  }, [onReachEnd]);

  useEffect(() => {
    const root = rootRef?.current;
    const sentinel = sentinelRef.current;

    if (
      !isEnabled ||
      !sentinel ||
      typeof IntersectionObserver === 'undefined' ||
      (rootRef && !root)
    )
      return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (!entry?.isIntersecting) return;
        if (
          !shouldFetchToFill &&
          root &&
          root.scrollHeight <= root.clientHeight
        )
          return;
        onReachEndRef.current();
      },
      {
        root,
        rootMargin: `0px 0px ${threshold}px 0px`,
        ...(!root && { scrollMargin: `0px 0px ${threshold}px 0px` }),
      },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [isEnabled, rootRef, sentinelRef, shouldFetchToFill, threshold]);
};
