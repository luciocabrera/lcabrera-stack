/**
 * Renders routes in a browser router that can also store table settings in a cookie, and waits for the first load.
 */

import type { RouteObject } from 'react-router';

import { act, render } from '@testing-library/react';
import { createBrowserRouter, RouterProvider } from 'react-router';

import { PERSIST_COOKIE_ACTION } from '#ui/constants/globalSettings.constants';

import { persistCookieAsSameOrigin } from './persistCookieAsSameOrigin.util';
import { settleRouter } from './settleRouter.util';

export const renderPersistedRoutes = async (routes: RouteObject[]) => {
  const router = createBrowserRouter([
    ...routes,
    { action: persistCookieAsSameOrigin, path: PERSIST_COOKIE_ACTION },
  ]);

  await act(async () => {
    render(<RouterProvider router={router} />);
    await Promise.resolve();
  });
  await settleRouter(router);

  return router;
};
