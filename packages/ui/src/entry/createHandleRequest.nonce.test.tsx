import type {
  LoaderFunctionArgs,
  MiddlewareFunction,
  ServerBuild,
} from 'react-router';

import { Suspense } from 'react';
import {
  Await,
  createRequestHandler,
  Outlet,
  redirect,
  RouterContextProvider,
  useLoaderData,
  useRouteLoaderData,
} from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { LayoutProps } from '#ui/types/ui.types';

import { AppDocument } from '#ui/components/AppDocument';
import { getRootLoaderData } from '#ui/routing/shared/getRootLoaderData.util';
import {
  createHandleRequest,
  createSecurityHeadersMiddleware,
  cspNonceContext,
} from '#ui/server';

type RequestArgs = {
  readonly header?: string;
  readonly path: string;
};

type RootData = ReturnType<typeof getRootLoaderData>;

type RouteModule = NonNullable<ServerBuild['routes'][string]>['module'];

type TestRoute = {
  readonly id: string;
  readonly module: RouteModule;
  readonly parentId?: string;
  readonly path?: string;
};

const DEFERRED_TEXT = 'arrived late';

const loadRoot = ({ context, request }: LoaderFunctionArgs) => {
  if (new URL(request.url).pathname === '/root-failure') {
    throw new Error('the root loader failed');
  }

  return getRootLoaderData({ context, request });
};

const Layout = ({ children }: LayoutProps) => (
  <AppDocument rootData={useRouteLoaderData<RootData>('root')}>
    {children}
  </AppDocument>
);

const ErrorBoundary = () => <h1>Something went wrong</h1>;

const Page = () => {
  const { late } = useLoaderData<{ readonly late: Promise<string> }>();

  return (
    <Suspense fallback={<p>waiting</p>}>
      <Await resolve={late}>{(text) => <p>{text}</p>}</Await>
    </Suspense>
  );
};

const loadPage = () => ({
  late: new Promise<string>((resolve) => {
    setTimeout(() => resolve(DEFERRED_TEXT), 20);
  }),
});

const toRouteManifest = ({ id, module, parentId, path }: TestRoute) => ({
  caseSensitive: undefined,
  id,
  index: undefined,
  module,
  parentId,
  path,
});

const toAssetRoute = ({ id, module, parentId, path }: TestRoute) => ({
  clientActionModule: undefined,
  clientLoaderModule: undefined,
  clientMiddlewareModule: undefined,
  hasAction: false,
  hasClientAction: false,
  hasClientLoader: false,
  hasClientMiddleware: false,
  hasDefaultExport: module.default !== undefined,
  hasErrorBoundary: module.ErrorBoundary !== undefined,
  hasLoader: module.loader !== undefined,
  hydrateFallbackModule: undefined,
  id,
  module: `/assets/${id}.js`,
  parentId,
  path,
});

const createApp = (middleware?: MiddlewareFunction<Response>) => {
  const routes: readonly TestRoute[] = [
    {
      id: 'root',
      module: {
        default: () => <Outlet />,
        ErrorBoundary,
        Layout,
        loader: loadRoot,
        middleware: middleware === undefined ? [] : [middleware],
      },
      path: '',
    },
    {
      id: 'page',
      module: { default: Page, loader: loadPage },
      parentId: 'root',
      path: 'page',
    },
    {
      id: 'failure',
      module: {
        default: () => <p>never shown</p>,
        loader: () => {
          throw new Error('the page loader failed');
        },
      },
      parentId: 'root',
      path: 'failure',
    },
    {
      id: 'root-failure',
      module: { default: () => <p>never shown</p> },
      parentId: 'root',
      path: 'root-failure',
    },
    {
      id: 'old',
      module: {
        default: () => <p>never shown</p>,
        loader: () => redirect('/page'),
      },
      parentId: 'root',
      path: 'old',
    },
    {
      id: 'missing',
      module: {
        default: () => <p>never shown</p>,
        loader: () => {
          throw new Response('Not Found', { status: 404 });
        },
      },
      parentId: 'root',
      path: 'missing/*',
    },
  ];
  const { handleRequest, streamTimeout } = createHandleRequest();
  const build: ServerBuild = {
    allowedActionOrigins: false,
    assets: {
      entry: { imports: [], module: '/assets/entry.js' },
      routes: Object.fromEntries(
        routes.map((route) => [route.id, toAssetRoute(route)]),
      ),
      url: '/assets/manifest.js',
      version: 'test',
    },
    assetsBuildDirectory: 'build/client',
    basename: '/',
    entry: { module: { default: handleRequest, streamTimeout } },
    future: {},
    isSpaMode: false,
    prerender: [],
    publicPath: '/',
    routeDiscovery: { manifestPath: '/__manifest', mode: 'initial' },
    routes: Object.fromEntries(
      routes.map((route) => [route.id, toRouteManifest(route)]),
    ),
    ssr: true,
  };

  return createRequestHandler(build, 'production');
};

const supplyNonce = (nonce: string) => {
  const middleware: MiddlewareFunction<Response> = async (
    { context },
    next,
  ) => {
    context.set(cspNonceContext, nonce);
    const response = await next();
    response.headers.set('Content-Security-Policy', `'nonce-${nonce}'`);

    return response;
  };

  return middleware;
};

const requestFor = ({ header, path }: RequestArgs) =>
  new Request(`https://example.test${path}`, {
    headers: header === undefined ? {} : { 'x-csp-nonce': header },
  });

const readScriptNonces = (html: string) => {
  const nonces = Array.from(
    html.matchAll(/<script\b([^>]*)>/giu),
    ([, attributes = '']) => / nonce="([^"]*)"/iu.exec(attributes)?.[1],
  );

  return [...new Set(nonces)];
};

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the nonce on a streamed page', () => {
  it('is on every script when a loader value arrives late', async () => {
    const response = await createApp()(
      requestFor({ header: 'from-header', path: '/page' }),
    );
    const html = await response.text();

    expect(html).toContain(DEFERRED_TEXT);
    expect(html).toContain('streamController.enqueue(');
    expect(html).toContain('streamController.close()');
    expect(html).toContain('$RC(');
    expect(readScriptNonces(html)).toEqual(['from-header']);
  });

  it.each([
    { page: 'a failed page loader', path: '/failure', status: 500 },
    { page: 'a failed root loader', path: '/root-failure', status: 500 },
    { page: 'a path with no route', path: '/nowhere', status: 404 },
  ])('is on every script after $page', async ({ path, status }) => {
    const response = await createApp()(
      requestFor({ header: 'from-header', path }),
    );
    const html = await response.text();

    expect(response.status).toBe(status);
    expect(html).toContain('Something went wrong');
    expect(html).toContain('streamController.close()');
    expect(readScriptNonces(html)).toEqual(['from-header']);
  });

  it('is escaped', async () => {
    const response = await createApp(
      supplyNonce(`a+/=&'"><script>alert(1)</script>`),
    )(requestFor({ path: '/page' }));
    const html = await response.text();

    expect(readScriptNonces(html)).toEqual([
      'a+/=&amp;&#x27;&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;',
    ]);
    expect(html).not.toContain('<script>');
  });

  it.each([
    { header: undefined, source: 'nothing supplies one' },
    { header: '', source: 'the header is empty' },
  ])('is absent when $source', async ({ header }) => {
    const response = await createApp()(requestFor({ header, path: '/page' }));
    const html = await response.text();

    expect(readScriptNonces(html)).toEqual([undefined]);
    expect(html).not.toMatch(/ nonce=|csp-nonce/u);
  });
});

describe('a nonce from the request context', () => {
  it.each([
    { page: 'a page', path: '/page', status: 200 },
    { page: 'an error page', path: '/failure', status: 500 },
    { page: 'a root error page', path: '/root-failure', status: 500 },
    { page: 'a catch-all 404 page', path: '/missing/here', status: 404 },
  ])('reaches $page and wins over the header', async ({ path, status }) => {
    const response = await createApp(supplyNonce('from-app'))(
      requestFor({ header: 'from-visitor', path }),
    );
    const html = await response.text();

    expect(response.status).toBe(status);
    expect(response.headers.get('Content-Security-Policy')).toBe(
      "'nonce-from-app'",
    );
    expect(readScriptNonces(html)).toEqual(['from-app']);
    expect(html).not.toContain('from-visitor');
  });

  it('is made by the security-headers middleware for the policy too', async () => {
    const response = await createApp(createSecurityHeadersMiddleware())(
      requestFor({ header: 'from-visitor', path: '/page' }),
    );
    const html = await response.text();
    const [nonce] = readScriptNonces(html);

    expect(nonce).toMatch(/^[\w+/]{22}==$/u);
    expect(response.headers.get('Content-Security-Policy')).toContain(
      `script-src 'self' 'nonce-${nonce ?? ''}';`,
    );
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(readScriptNonces(html)).toEqual([nonce]);
    expect(html).toContain(DEFERRED_TEXT);
  });

  it('can go in the policy of a redirect', async () => {
    const response = await createApp(supplyNonce('from-app'))(
      requestFor({ path: '/old' }),
    );

    expect(response.status).toBe(302);
    expect(response.headers.get('Content-Security-Policy')).toBe(
      "'nonce-from-app'",
    );
  });

  it('is also read from the context a custom server passes', async () => {
    const context = new RouterContextProvider();
    context.set(cspNonceContext, 'from-server');

    const response = await createApp()(
      requestFor({ path: '/nowhere' }),
      context,
    );

    expect(readScriptNonces(await response.text())).toEqual(['from-server']);
  });

  it('is never shared by two requests at the same time', async () => {
    const bothStarted = Promise.withResolvers<void>();
    const nonces = ['first', 'second'];
    let started = 0;
    const middleware: MiddlewareFunction<Response> = async (
      { context },
      next,
    ) => {
      context.set(cspNonceContext, nonces[started] ?? 'unexpected');
      started += 1;

      if (started === nonces.length) bothStarted.resolve();

      await bothStarted.promise;

      return next();
    };
    const handle = createApp(middleware);

    const request = requestFor({ path: '/page' });
    const responses = await Promise.all(nonces.map(() => handle(request)));
    const pages = await Promise.all(
      responses.map((response) => response.text()),
    );

    const found = pages.map((html) => readScriptNonces(html));

    expect(found).toEqual([['first'], ['second']]);
  });
});
