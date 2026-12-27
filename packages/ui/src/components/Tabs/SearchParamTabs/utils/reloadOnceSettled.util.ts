import type { DataRouter } from 'react-router';

import { isReloadPending } from './isReloadPending.util';
import { waitForRouterState } from './waitForRouterState.util';

export const reloadOnceSettled = async (
  router: Pick<DataRouter, 'revalidate' | 'state' | 'subscribe'>,
) => {
  const { pathname } = router.state.location;

  await waitForRouterState({
    isDone: (state) =>
      state.navigation.state === 'idle' && !isReloadPending(state),
    router,
  });

  if (
    router.state.location.pathname === pathname &&
    router.state.revalidation === 'idle'
  ) {
    await router.revalidate();
  }
};
