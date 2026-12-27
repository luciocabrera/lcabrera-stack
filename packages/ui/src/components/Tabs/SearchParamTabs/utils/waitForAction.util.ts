import type { DataRouter } from 'react-router';

import { waitForRouterState } from './waitForRouterState.util';

export const waitForAction = async (
  router: Pick<DataRouter, 'state' | 'subscribe'>,
) => {
  const { pathname } = router.state.location;

  await waitForRouterState({
    isDone: (state) => state.navigation.state !== 'submitting',
    router,
  });

  const { location, navigation } = router.state;

  return {
    isStillOnPage: (navigation.location ?? location).pathname === pathname,
  };
};
