import type { RefObject } from 'react';

import { useLayoutEffect, useState } from 'react';

type UseIsFormEndBelowFoldArgs = {
  readonly endRef: RefObject<HTMLElement | null>;
};

const FOLD_MARGIN = 64;

const SCROLLING = /auto|scroll|hidden/u;

const isScrollContainer = (element: Element) => {
  const { overflowX, overflowY } = getComputedStyle(element);

  return SCROLLING.test(`${overflowX} ${overflowY}`);
};

const findScrollContainer = (element: HTMLElement) => {
  let candidate = element.parentElement?.parentElement ?? undefined;

  while (
    candidate &&
    candidate !== document.body &&
    candidate !== document.documentElement
  ) {
    if (isScrollContainer(candidate)) return candidate;

    candidate = candidate.parentElement ?? undefined;
  }

  return undefined;
};

export const useIsFormEndBelowFold = ({
  endRef,
}: UseIsFormEndBelowFoldArgs) => {
  const [isBelowFold, setIsBelowFold] = useState(false);

  useLayoutEffect(() => {
    const end = endRef.current;

    if (!end || typeof IntersectionObserver === 'undefined') return;

    const root = findScrollContainer(end);
    const foldBottom =
      (root?.getBoundingClientRect().bottom ??
        document.documentElement.clientHeight) - FOLD_MARGIN;

    setIsBelowFold(end.getBoundingClientRect().top > foldBottom);

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsBelowFold(
          entry !== undefined &&
            !entry.isIntersecting &&
            entry.boundingClientRect.top > (entry.rootBounds?.top ?? 0),
        );
      },
      { root, rootMargin: `0px 0px -${FOLD_MARGIN}px 0px` },
    );
    observer.observe(end);

    return () => {
      observer.disconnect();
    };
  }, [endRef]);

  return isBelowFold;
};
