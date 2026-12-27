import type { DataRouter } from 'react-router';

import { isReloadPending } from './isReloadPending.util';

type SettlingRouter = Pick<DataRouter, 'revalidate' | 'state' | 'subscribe'>;

const waitUntilSettled = (router: SettlingRouter) =>
  new Promise<void>((resolve) => {
    const unsubscribe = router.subscribe((state) => {
      if (state.navigation.state !== 'idle' || isReloadPending(state)) {
        return;
      }

      unsubscribe();
      resolve();
    });
  });

export const reloadOnceSettled = async (router: SettlingRouter) => {
  const { pathname } = router.state.location;

  await waitUntilSettled(router);

  if (
    router.state.location.pathname === pathname &&
    router.state.revalidation === 'idle'
  ) {
    await router.revalidate();
  }
};
