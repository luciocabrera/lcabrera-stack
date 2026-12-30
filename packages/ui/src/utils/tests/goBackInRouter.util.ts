/**
 * Goes one step back in a data router and waits until the page of that step has loaded.
 */

import type { createBrowserRouter } from 'react-router';

import { act, waitFor } from '@testing-library/react';
import { expect } from 'vite-plus/test';

import { settleRouter } from './settleRouter.util';

export const goBackInRouter = async (
  router: ReturnType<typeof createBrowserRouter>,
) => {
  const { location } = router.state;

  await act(async () => {
    await router.navigate(-1);
  });
  await waitFor(() => {
    expect(router.state.location).not.toBe(location);
  });
  await settleRouter(router);
};
