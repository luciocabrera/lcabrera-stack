import { describe, expect, it, vi } from 'vite-plus/test';

import { createSlowRouter } from '../SearchParamTabs.fixtures';
import { reloadOnceSettled } from './reloadOnceSettled.service';

describe('reloadOnceSettled', () => {
  it('reloads once the navigation has landed', async () => {
    const { finish, router } = createSlowRouter();
    const revalidate = vi.spyOn(router, 'revalidate');

    void router.navigate('/page?tab=b');
    void reloadOnceSettled(router);

    expect(revalidate).not.toHaveBeenCalled();

    await finish();

    expect(revalidate).toHaveBeenCalledOnce();
  });

  it('does not reload another page', async () => {
    const { finish, router } = createSlowRouter();
    const revalidate = vi.spyOn(router, 'revalidate');

    void router.navigate('/other');
    void reloadOnceSettled(router);
    await finish();

    expect(router.state.location.pathname).toBe('/other');
    expect(revalidate).not.toHaveBeenCalled();
  });

  it('starts one reload for two waits', async () => {
    const { finish, router } = createSlowRouter();
    const revalidate = vi.spyOn(router, 'revalidate');

    void router.navigate('/page?tab=b');
    void reloadOnceSettled(router);
    void reloadOnceSettled(router);
    await finish();

    expect(revalidate).toHaveBeenCalledOnce();
  });
});
