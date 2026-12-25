/**
 * Answers one request through a static handler over a suite's routes, as a server render does, and returns the route's loader data with the tree to render.
 */

import type { RouteObject } from 'react-router';

import {
  createStaticHandler,
  createStaticRouter,
  StaticRouterProvider,
} from 'react-router';

type QueryStaticRouteArgs = {
  readonly cookie?: string;
  readonly routeId: string;
  readonly routes: RouteObject[];
  readonly url: string;
};

export const queryStaticRoute = async ({
  cookie,
  routeId,
  routes,
  url,
}: QueryStaticRouteArgs) => {
  const handler = createStaticHandler(routes);
  const context = await handler.query(
    new Request(url, {
      headers: cookie === undefined ? undefined : { cookie },
    }),
  );

  if (context instanceof Response) {
    throw new TypeError('the route answered with a Response, not route data');
  }

  const tree = (
    <StaticRouterProvider
      context={context}
      hydrate={false}
      router={createStaticRouter(handler.dataRoutes, context)}
    />
  );

  return { loaderData: context.loaderData[routeId] as unknown, tree };
};
