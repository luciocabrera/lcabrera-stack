import { use, useEffect, useState } from 'react';
import { UNSAFE_DataRouterContext } from 'react-router';

import { useIsHydrated } from '#ui/hooks/useIsHydrated.hook';

import { startWriteTracker } from './writeTracker.service';

export const useWriteTracker = () => {
  const router = use(UNSAFE_DataRouterContext)?.router;
  const isHydrated = useIsHydrated();
  const [isFromServer] = useState(!isHydrated);

  useEffect(() => {
    if (router && isFromServer) startWriteTracker(router);
  }, [isFromServer, router]);
};
