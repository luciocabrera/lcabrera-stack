import type { BlockerFunction } from 'react-router';

import { useState } from 'react';
import { useBlocker } from 'react-router';

import type { FormLeaveSource } from '#ui/components/Form/FormLeaveGuard/FormLeaveGuard.types';

export const useLeaveBlocker = (sources: readonly FormLeaveSource[]) => {
  const [hasAsked, setHasAsked] = useState(false);

  const shouldBlock: BlockerFunction = ({ currentLocation, nextLocation }) => {
    const asking = new Set(sources);

    for (const source of sources) {
      if (source.takePermission()) asking.delete(source);
    }

    const isBlocked =
      [...asking].some((source) => source.isUnsaved()) &&
      currentLocation.pathname !== nextLocation.pathname;

    if (isBlocked) setHasAsked(true);

    return isBlocked;
  };

  const blocker = useBlocker(shouldBlock);

  return {
    hasAsked,
    isAsking: blocker.state === 'blocked',
    leave: () => blocker.proceed?.(),
    stay: () => blocker.reset?.(),
  };
};
