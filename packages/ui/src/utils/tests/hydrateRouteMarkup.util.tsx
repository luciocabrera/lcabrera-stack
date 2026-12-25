/**
 * Hydrates a memory router over a route's server markup, seeded with that route's server loader data the way a framework ships it, and lets the first client render settle.
 */

import type { RouteObject } from 'react-router';

import { createMemoryRouter, RouterProvider } from 'react-router';

import { hydrateServerMarkup } from './hydrateServerMarkup.util';
import { settleRouter } from './settleRouter.util';

type HydrateRouteMarkupArgs = {
  readonly container: HTMLElement;
  readonly initialEntry: string;
  readonly loaderData: {
    readonly dataPromise: Promise<unknown>;
  };
  readonly routeId: string;
  readonly routes: RouteObject[];
};

export const hydrateRouteMarkup = async ({
  container,
  initialEntry,
  loaderData,
  routeId,
  routes,
}: HydrateRouteMarkupArgs) => {
  const { dataPromise, ...serializable } = loaderData;
  const router = createMemoryRouter(routes, {
    hydrationData: {
      loaderData: {
        [routeId]: {
          ...structuredClone(serializable),
          dataPromise: Promise.resolve(await dataPromise),
        },
      },
    },
    initialEntries: [initialEntry],
  });
  const hydrated = await hydrateServerMarkup({
    container,
    tree: <RouterProvider router={router} />,
  });

  await settleRouter(router);

  return { ...hydrated, router };
};
