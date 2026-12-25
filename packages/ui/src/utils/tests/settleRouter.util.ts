/**
 * Waits until a data router has no navigation and no fetcher in flight, then lets the render that follows commit.
 */

import type { createMemoryRouter } from 'react-router';

import { act, waitFor } from '@testing-library/react';
import { expect } from 'vite-plus/test';

export const settleRouter = async (
  router: ReturnType<typeof createMemoryRouter>,
) => {
  await waitFor(() => {
    expect(router.state.navigation.state).toBe('idle');
    expect(
      router.state.fetchers
        .values()
        .every((fetcher) => fetcher.state === 'idle'),
    ).toBe(true);
  });
  await act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
  });
};
