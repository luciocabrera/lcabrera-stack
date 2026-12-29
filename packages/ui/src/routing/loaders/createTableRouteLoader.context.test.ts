import type { LoaderFunctionArgs } from 'react-router';

import { createContext, RouterContextProvider } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import { createTableRouteLoader } from './createTableRouteLoader.util';

type Page = { readonly data: readonly Row[] };

type RouteArgs = Pick<LoaderFunctionArgs, 'context' | 'request'>;

type Row = { readonly id: number };

const userContext = createContext<string>();

const baseConfig = {
  appId: 'test-app',
  columns: [],
  persistenceKey: 'rows',
  title: { plural: 'Rows', singular: 'Row' },
};

const toLoaderArgs = () => {
  const context = new RouterContextProvider();
  context.set(userContext, 'reader-1');
  const url = new URL('http://localhost/rows');

  return {
    context,
    params: {},
    pattern: '/rows',
    request: new Request(url),
    url,
  };
};

describe('createTableRouteLoader context', () => {
  it('hands the first-page read the context and request of the route', async () => {
    const fetchPage = vi.fn<(args: RouteArgs) => Promise<Page>>(async () => ({
      data: [],
    }));
    const args = toLoaderArgs();

    await createTableRouteLoader<Row, Page>({
      ...baseConfig,
      fetchPage,
      tableName: 'rows',
    })(args);

    expect(fetchPage.mock.calls[0]?.[0].context).toBe(args.context);
    expect(fetchPage.mock.calls[0]?.[0].request).toBe(args.request);
  });

  it('lets a source read what middleware set', async () => {
    const result = await createTableRouteLoader<Row, { readonly user: string }>(
      {
        ...baseConfig,
        source: {
          fetchPage: async ({ context }) => ({
            user: context.get(userContext),
          }),
          tableName: 'rows',
        },
      },
    )(toLoaderArgs());

    await expect(result.dataPromise).resolves.toEqual({ user: 'reader-1' });
  });

  it('hands the locked filters the context and request of the route', async () => {
    const resolveLockedFilters = vi.fn<(args: RouteArgs) => undefined>();
    const args = toLoaderArgs();

    await createTableRouteLoader<Row, Page>({
      ...baseConfig,
      fetchPage: async () => ({ data: [] }),
      resolveLockedFilters,
      tableName: 'rows',
    })(args);

    expect(resolveLockedFilters.mock.calls[0]?.[0].context).toBe(args.context);
    expect(resolveLockedFilters.mock.calls[0]?.[0].request).toBe(args.request);
  });

  it('takes a source that reads the request alone', async () => {
    const result = await createTableRouteLoader<Row, { readonly path: string }>(
      {
        ...baseConfig,
        fetchPage: async ({ request }: { readonly request: Request }) => ({
          path: new URL(request.url).pathname,
        }),
        tableName: 'rows',
      },
    )(toLoaderArgs());

    await expect(result.dataPromise).resolves.toEqual({ path: '/rows' });
  });
});
