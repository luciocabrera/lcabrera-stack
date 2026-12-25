import type { UIEvent } from 'react';

import { use, useLayoutEffect, useRef } from 'react';
import {
  UNSAFE_DataRouterStateContext,
  useLocation,
  useNavigationType,
} from 'react-router';

import { decodeHashTargetId } from './utils/decodeHashTargetId.util';
import { planContainerScroll } from './utils/planContainerScroll.util';

export const useContainerScrollRestoration = () => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const isScrollResetPrevented =
    use(UNSAFE_DataRouterStateContext)?.preventScrollReset === true;
  const containerRef = useRef<HTMLDivElement>(null);
  const savedOffsetsRef = useRef(new Map<string, number>());
  const previousLocationRef = useRef(location);

  useLayoutEffect(() => {
    const previous = previousLocationRef.current;
    const container = containerRef.current;
    const savedOffsets = savedOffsetsRef.current;

    previousLocationRef.current = location;

    if (!container || previous.key === location.key) return;

    const targetId = decodeHashTargetId(location.hash);
    const target =
      targetId === undefined
        ? undefined
        : (document.getElementById(targetId) ?? undefined);
    const plan = planContainerScroll({
      hasHashTarget: target !== undefined,
      isScrollResetPrevented,
      navigationType,
      next: location,
      previous,
      savedOffset: savedOffsets.get(location.key),
    });

    switch (plan.kind) {
      case 'hash': {
        target?.scrollIntoView();
        break;
      }
      case 'keep': {
        break;
      }
      case 'restore': {
        container.scrollTop = plan.top;
        break;
      }
      case 'top': {
        container.scrollTop = 0;
        break;
      }
    }

    savedOffsets.set(location.key, container.scrollTop);
  }, [isScrollResetPrevented, location, navigationType]);

  const handleScroll = (event: UIEvent<HTMLDivElement>) => {
    savedOffsetsRef.current.set(location.key, event.currentTarget.scrollTop);
  };

  return { containerRef, handleScroll };
};
