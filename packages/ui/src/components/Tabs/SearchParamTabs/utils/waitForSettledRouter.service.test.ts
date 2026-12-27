import { describe, expect, it, vi } from 'vite-plus/test';

import { createSlowRouter } from '../SearchParamTabs.fixtures';
import { waitForSettledRouter } from './waitForSettledRouter.service';

describe('waitForSettledRouter', () => {
  it('waits for the action and its reload', async () => {
    const { finish, router, submit } = createSlowRouter();
    const onSettled = vi.fn();

    submit();
    void waitForSettledRouter(router).then(onSettled);
    await finish();

    expect(router.state.navigation.state).toBe('loading');
    expect(onSettled).not.toHaveBeenCalled();

    await finish();

    expect(onSettled).toHaveBeenCalledOnce();
  });

  it('stops listening once settled', async () => {
    const { finish, router } = createSlowRouter();
    const unsubscribe = vi.fn();
    const subscribe = vi.fn<typeof router.subscribe>((listener) => {
      const stop = router.subscribe(listener);

      return () => {
        stop();
        unsubscribe();
      };
    });

    void router.revalidate();
    void waitForSettledRouter({ subscribe });

    expect(unsubscribe).not.toHaveBeenCalled();

    await finish();

    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
