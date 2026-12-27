import type { DataRouter } from 'react-router';

import { waitForSettledRouter } from './waitForSettledRouter.service';

export const reloadOnceSettled = async (
  router: Pick<DataRouter, 'revalidate' | 'state' | 'subscribe'>,
) => {
  const { pathname } = router.state.location;

  await waitForSettledRouter(router);

  if (
    router.state.location.pathname === pathname &&
    router.state.revalidation === 'idle'
  ) {
    await router.revalidate();
  }
};
