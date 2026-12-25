import type { Location } from 'react-router';

import { NavigationType } from 'react-router';

type PlanContainerScrollArgs = {
  readonly hasHashTarget: boolean;
  readonly isScrollResetPrevented: boolean;
  readonly navigationType: NavigationType;
  readonly next: Pick<Location, 'key' | 'pathname' | 'search'>;
  readonly previous: Pick<Location, 'key' | 'pathname' | 'search'>;
  readonly savedOffset: number | undefined;
};

export const planContainerScroll = ({
  hasHashTarget,
  isScrollResetPrevented,
  navigationType,
  next,
  previous,
  savedOffset,
}: PlanContainerScrollArgs) => {
  if (next.key === previous.key) return { kind: 'keep' } as const;

  if (savedOffset !== undefined && navigationType === NavigationType.Pop) {
    return { kind: 'restore', top: savedOffset } as const;
  }

  if (hasHashTarget) return { kind: 'hash' } as const;

  if (isScrollResetPrevented) return { kind: 'keep' } as const;

  if (next.pathname === previous.pathname && next.search !== previous.search) {
    return { kind: 'keep' } as const;
  }

  return { kind: 'top' } as const;
};
