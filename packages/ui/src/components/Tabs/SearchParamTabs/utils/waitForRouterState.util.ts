import type { DataRouter } from 'react-router';

type WaitForRouterStateArgs = {
  readonly isDone: (state: DataRouter['state']) => boolean;
  readonly router: Pick<DataRouter, 'subscribe'>;
};

export const waitForRouterState = ({
  isDone,
  router,
}: WaitForRouterStateArgs) =>
  new Promise<void>((resolve) => {
    const unsubscribe = router.subscribe((state) => {
      if (!isDone(state)) {
        return;
      }

      unsubscribe();
      resolve();
    });
  });
