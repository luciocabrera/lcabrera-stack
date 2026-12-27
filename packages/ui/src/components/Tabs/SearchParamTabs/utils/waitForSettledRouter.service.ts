import type { DataRouter } from 'react-router';

import { isRouterSettled } from './isRouterSettled.util';

export const waitForSettledRouter = (router: Pick<DataRouter, 'subscribe'>) =>
  new Promise<void>((resolve) => {
    const unsubscribe = router.subscribe((state) => {
      if (!isRouterSettled(state)) {
        return;
      }

      unsubscribe();
      resolve();
    });
  });
