import type { BlockerFunction } from 'react-router';

import { useState } from 'react';
import { useBlocker } from 'react-router';

import { useTakeFormLeavePermission } from '#ui/components/Form/contexts/FormContext/actions';

export const useLeaveBlocker = () => {
  const takePermission = useTakeFormLeavePermission();
  const [hasAsked, setHasAsked] = useState(false);

  const shouldBlock: BlockerFunction = ({ currentLocation, nextLocation }) => {
    const isBlocked =
      !takePermission() && currentLocation.pathname !== nextLocation.pathname;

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
