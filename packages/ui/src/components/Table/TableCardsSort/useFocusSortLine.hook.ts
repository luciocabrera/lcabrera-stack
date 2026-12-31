import type { RefObject } from 'react';

import { useEffect, useRef } from 'react';

type PendingFocus = {
  readonly count: number;
  readonly target: SortFocusTarget;
};

type SortFocusTarget = 'add' | 'last';

type UseFocusSortLineArgs = {
  readonly count: number;
  readonly ref: RefObject<HTMLElement | null>;
};

const SELECTORS = {
  add: '[data-sort-add]',
  last: 'select',
} as const satisfies Readonly<Record<SortFocusTarget, string>>;

/** Moves the focus once the number of sorted columns has changed: to the last list after a line is added, or to the button that adds one after a line is removed. */
export const useFocusSortLine = ({ count, ref }: UseFocusSortLineArgs) => {
  const pendingRef = useRef<PendingFocus>(undefined);

  useEffect(() => {
    const pending = pendingRef.current;

    if (pending === undefined || pending.count === count) return;

    pendingRef.current = undefined;

    [
      ...(ref.current?.querySelectorAll<HTMLElement>(
        SELECTORS[pending.target],
      ) ?? []),
    ]
      .at(-1)
      ?.focus({ preventScroll: true });
  });

  return (target: SortFocusTarget) => {
    pendingRef.current = { count, target };
  };
};
