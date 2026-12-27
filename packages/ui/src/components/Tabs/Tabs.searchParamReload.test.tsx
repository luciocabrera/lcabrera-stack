// @vitest-environment jsdom

import type {
  DataStrategyFunction,
  ShouldRevalidateFunctionArgs,
} from 'react-router';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  createMemoryRouter,
  createPath,
  Form,
  Link,
  Outlet,
  redirect,
  RouterContextProvider,
  RouterProvider,
  useFetcher,
  useLoaderData,
  useLocation,
  useRevalidator,
} from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { shouldRevalidateTabChange } from '#ui/routing/shared/shouldRevalidateTabChange.util';

import { Tabs } from './Tabs.component';
import { focusedTab, TABS_FIXTURE as tabs } from './Tabs.fixtures';

type PageProps = {
  readonly hasSideStrip: boolean;
};

type RenderArgs = {
  readonly getContext?: () => Promise<RouterContextProvider>;
  readonly hasHelper?: boolean;
  readonly hasLoaders?: boolean;
  readonly hasSideStrip?: boolean;
  readonly hasSkippedLoaders?: boolean;
  readonly initialEntries?: readonly string[];
  readonly isActionFailing?: boolean;
  readonly isActionSlow?: boolean;
  readonly isParentSkipping?: boolean;
  readonly isSingleFetch?: boolean;
  readonly redirectTo?: string;
};

const HELPER = {
  shouldRevalidate: (args: ShouldRevalidateFunctionArgs) =>
    shouldRevalidateTabChange({ ...args, searchParam: 'tab' }),
};

const SKIPPED = { shouldRevalidate: () => false };

const loadTogether: DataStrategyFunction = async ({ matches }) =>
  Object.fromEntries(
    await Promise.all(
      matches
        .filter((match) => match.shouldLoad)
        .map(async (match) => [match.route.id, await match.resolve()] as const),
    ),
  );

const SIDE_TABS = [
  { children: '', header: 'Side one', key: 'one' },
  { children: '', header: 'Side two', key: 'two' },
];

const Page = ({ hasSideStrip }: PageProps) => {
  const fetcher = useFetcher();
  const { revalidate } = useRevalidator();

  return (
    <>
      <p data-testid='page'>{useLoaderData<number>()}</p>
      <Tabs searchParam='tab' tabs={tabs} />
      {hasSideStrip ? <Tabs searchParam='side' tabs={SIDE_TABS} /> : null}
      <Link to='?tab=c'>Link to C</Link>
      <Link state={useLocation().state as unknown} to='?tab=c'>
        Link with the state
      </Link>
      <Link to='/other'>Other page</Link>
      <Form method='post'>
        <button type='submit'>Save</button>
      </Form>
      <Form action='/redirect' method='post'>
        <button type='submit'>Save and go</button>
      </Form>
      <fetcher.Form method='post'>
        <button type='submit'>Save in place</button>
      </fetcher.Form>
      <button onClick={() => void revalidate()} type='button'>
        Refresh
      </button>
    </>
  );
};

const Parent = () => (
  <>
    <p data-testid='parent'>{useLoaderData<number>()}</p>
    <Outlet />
  </>
);

const press = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByText(name));
  });
};

const renderPage = ({
  getContext,
  hasHelper = true,
  hasLoaders = true,
  hasSideStrip = false,
  hasSkippedLoaders = false,
  initialEntries = ['/page'],
  isActionFailing = false,
  isActionSlow = false,
  isParentSkipping = hasHelper,
  isSingleFetch = true,
  redirectTo = '/other',
}: RenderArgs = {}) => {
  const server = { value: 0 };
  const waiting = new Set<() => void>();
  const load = async () => {
    const { value } = server;
    const { promise, resolve } = Promise.withResolvers<number>();

    waiting.add(() => {
      resolve(value);
    });

    return promise;
  };
  const pageLoader = vi.fn(load);
  const parentLoader = vi.fn(load);
  const save = async () => {
    if (isActionSlow) {
      await load();
    }

    if (isActionFailing) {
      throw new Error('Not saved');
    }

    server.value = 1;

    return 'saved';
  };
  const router = createMemoryRouter(
    [
      {
        ...(isParentSkipping && HELPER),
        ...(hasSkippedLoaders && SKIPPED),
        children: [
          {
            ...(hasHelper && HELPER),
            ...(hasSkippedLoaders && SKIPPED),
            action: save,
            element: <Page hasSideStrip={hasSideStrip} />,
            errorElement: 'Save failed',
            id: 'page',
            ...(hasLoaders && { loader: pageLoader }),
            path: '/page',
          },
          {
            element: 'Other',
            ...(hasLoaders && { loader: load }),
            path: '/other',
          },
          {
            action: async () => {
              await save();

              return redirect(redirectTo);
            },
            path: '/redirect',
          },
        ],
        element: <Parent />,
        id: 'parent',
        ...(hasLoaders && { loader: parentLoader }),
      },
    ],
    {
      ...(isSingleFetch && { dataStrategy: loadTogether }),
      getContext,
      hydrationData: { loaderData: { page: 0, parent: 0 } },
      initialEntries: [...initialEntries],
    },
  );
  const revalidate = vi.spyOn(router, 'revalidate');

  render(<RouterProvider router={router} />);

  const finishLoads = async () => {
    await act(async () => {
      waiting.forEach((finish) => {
        finish();
      });
      waiting.clear();
    });
  };

  return {
    finishLoads,
    pageLoader,
    parentLoader,
    revalidate,
    router,
    server,
  };
};

const shown = () => ({
  page: screen.getByTestId('page').textContent,
  parent: screen.getByTestId('parent').textContent,
  tab: focusedTab().textContent,
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const RELOADS = ['Save', 'Save in place', 'Save and go', 'Refresh'].flatMap(
  (start) =>
    [true, false].map((isSingleFetch) => ({
      isSingleFetch,
      mode: isSingleFetch ? 'single fetch' : 'a loader each',
      start,
    })),
);

describe('Tabs with searchParam while the page reloads', () => {
  it.each(RELOADS)(
    'opens the tab at once and ends with the new data after $start, with $mode',
    async ({ isSingleFetch, start }) => {
      const { finishLoads, revalidate, server } = renderPage({ isSingleFetch });

      server.value = 1;
      await press(start);
      revalidate.mockClear();
      await press('Tab B');

      expect(shown()).toStrictEqual({ page: '0', parent: '0', tab: 'Tab B' });

      await finishLoads();
      await finishLoads();

      expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab B' });
      expect(revalidate).toHaveBeenCalledOnce();
    },
  );

  it.each(RELOADS)(
    'ends with the new data without the helper after $start, with $mode',
    async ({ isSingleFetch, start }) => {
      const { finishLoads, server } = renderPage({
        hasHelper: false,
        isSingleFetch,
      });

      server.value = 1;
      await press(start);
      await press('Tab B');
      await finishLoads();
      await finishLoads();

      expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab B' });
    },
  );

  it.each(['Save', 'Save in place', 'Refresh'])(
    'keeps the last of two quick choices and reloads once after %s',
    async (start) => {
      const { finishLoads, revalidate, server } = renderPage({
        isParentSkipping: false,
      });

      server.value = 1;
      await press(start);
      revalidate.mockClear();
      await press('Tab B');
      await press('Tab C');

      expect(revalidate).not.toHaveBeenCalled();

      await finishLoads();

      expect(shown()).toStrictEqual({ page: '0', parent: '1', tab: 'Tab C' });

      await finishLoads();

      expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab C' });
      expect(revalidate).toHaveBeenCalledOnce();
    },
  );

  it('reloads again when a tab is chosen during its own reload', async () => {
    const { finishLoads, revalidate } = renderPage();

    await press('Save');
    await press('Tab B');
    await press('Tab C');

    expect(revalidate).toHaveBeenCalledTimes(2);

    await finishLoads();

    expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab C' });
  });

  it('leaves the reload alone when the open tab is chosen', async () => {
    const { finishLoads, pageLoader, revalidate } = renderPage();

    await press('Save');
    await press('Tab A');
    await finishLoads();

    expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab A' });
    expect(pageLoader).toHaveBeenCalledOnce();
    expect(revalidate).not.toHaveBeenCalled();
  });

  it('does not reload another page the reader went to', async () => {
    const { finishLoads, revalidate, router } = renderPage({
      isParentSkipping: false,
    });

    await press('Save');
    await press('Tab B');
    await press('Other page');
    await finishLoads();

    expect(createPath(router.state.location)).toBe('/other');
    expect(screen.getByTestId('parent').textContent).toBe('1');
    expect(revalidate).not.toHaveBeenCalled();
  });

  it('runs no loader for a choice after the reload', async () => {
    const { finishLoads, pageLoader, parentLoader } = renderPage();

    await press('Save');
    await press('Tab B');
    await finishLoads();
    pageLoader.mockClear();
    parentLoader.mockClear();
    await press('Tab C');

    expect(shown().tab).toBe('Tab C');
    expect(pageLoader).not.toHaveBeenCalled();
    expect(parentLoader).not.toHaveBeenCalled();
  });
});

describe('Tabs with searchParam while an action runs', () => {
  it.each([
    { choices: ['Tab B'], hasHelper: true, navigations: 1, search: '?tab=b' },
    { choices: ['Tab B'], hasHelper: false, navigations: 1, search: '?tab=b' },
    {
      choices: ['Tab B', 'Tab C'],
      hasHelper: true,
      navigations: 1,
      search: '?tab=c',
    },
    {
      choices: ['Tab B', 'Tab C', 'Tab B'],
      hasHelper: true,
      navigations: 1,
      search: '?tab=b',
    },
    {
      choices: ['Tab B', 'Tab A'],
      hasHelper: true,
      navigations: 0,
      search: '',
    },
  ])(
    'opens $choices at once, and ends with what it saved with the helper $hasHelper',
    async ({ choices, hasHelper, navigations, search }) => {
      const { finishLoads, router } = renderPage({
        hasHelper,
        isActionSlow: true,
      });
      const last = choices.at(-1);

      await press('Save');

      const submission = router.state.navigation;

      expect(submission.state).toBe('submitting');

      const navigate = vi.spyOn(router, 'navigate');

      for (const choice of choices) {
        await press(choice);

        expect(shown().tab).toBe(choice);
      }

      expect(router.state.navigation).toBe(submission);

      await finishLoads();

      expect(shown()).toStrictEqual({ page: '0', parent: '0', tab: last });

      await finishLoads();
      await finishLoads();

      expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: last });
      expect(router.state.location.search).toBe(search);
      expect(navigate).toHaveBeenCalledTimes(navigations);
      expect(router.state.navigation.state).toBe('idle');
    },
  );

  it('holds a tab again for the next action', async () => {
    const { finishLoads, router } = renderPage({ isActionSlow: true });

    for (const choice of ['Tab B', 'Tab C']) {
      await press('Save');
      await press(choice);
      await finishLoads();
      await finishLoads();
    }

    expect(shown().tab).toBe('Tab C');
    expect(router.state.location.search).toBe('?tab=c');
  });

  it('follows the URL again once the action is done', async () => {
    const { finishLoads, router } = renderPage({ isActionSlow: true });

    await press('Save');
    await press('Tab B');
    await finishLoads();
    await finishLoads();
    await act(() => router.navigate('/page?tab=c'));

    expect(shown().tab).toBe('Tab C');
  });

  it('keeps the tab when the action redirects to the same page', async () => {
    const { finishLoads, router } = renderPage({
      isActionSlow: true,
      redirectTo: '/page?q=1',
    });

    await press('Save and go');
    await press('Tab B');
    await finishLoads();
    await finishLoads();

    expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab B' });
    expect(router.state.location.search).toBe('?q=1&tab=b');
  });

  it.each(
    [
      { hasLoaders: false, page: 'a page without loaders' },
      { hasSkippedLoaders: true, page: 'a page that skips its loaders' },
    ].flatMap((page) => [
      { ...page, redirectTo: '/page', search: '?tab=b' },
      { ...page, redirectTo: '/page?saved=1', search: '?saved=1&tab=b' },
    ]),
  )(
    'keeps the tab when the action redirects to $redirectTo, $page',
    async ({ hasLoaders, hasSkippedLoaders, redirectTo, search }) => {
      const { finishLoads, router } = renderPage({
        hasLoaders,
        hasSkippedLoaders,
        isActionSlow: true,
        isSingleFetch: false,
        redirectTo,
      });

      await press('Save and go');
      await press('Tab B');
      await finishLoads();

      expect(router.state.location.search).toBe(search);
      expect(focusedTab().textContent).toBe('Tab B');
    },
  );

  it.each([
    { isBack: true, name: 'Back' },
    { isBack: false, name: 'a link that passes its state on' },
  ])(
    'gives way to $name where an earlier action redirected to the page',
    async ({ isBack }) => {
      const { finishLoads, router } = renderPage({
        hasLoaders: false,
        isActionSlow: true,
        isSingleFetch: false,
        redirectTo: '/page?tab=c',
      });

      await press('Save and go');
      await finishLoads();
      await act(() =>
        isBack
          ? router.navigate('/page')
          : router.navigate('/page', { state: router.state.location.state }),
      );
      await press('Save');
      await press('Tab B');
      await (isBack
        ? act(() => router.navigate(-1))
        : press('Link with the state'));
      await finishLoads();

      expect(router.state.location.search).toBe('?tab=c');
      expect(focusedTab().textContent).toBe('Tab C');
    },
  );

  it('goes where the action redirects', async () => {
    const { finishLoads, router } = renderPage({ isActionSlow: true });

    await press('Save and go');
    await press('Tab B');
    await finishLoads();
    await finishLoads();

    expect(createPath(router.state.location)).toBe('/other');
    expect(screen.queryByRole('tab')).toBeNull();
  });

  it.each(
    [true, false].flatMap((hasLoaders) => [
      { hasLoaders, isBack: false, name: 'a link' },
      { hasLoaders, isBack: true, name: 'Back' },
    ]),
  )(
    'gives way to $name on the same page, with loaders $hasLoaders',
    async ({ hasLoaders, isBack }) => {
      const { finishLoads, router } = renderPage({
        hasLoaders,
        initialEntries: ['/page?tab=c', '/page'],
        isActionSlow: true,
        isSingleFetch: false,
      });

      await press('Save');
      await press('Tab B');
      await (isBack
        ? act(async () => {
            void router.navigate(-1);
          })
        : press('Link to C'));
      await finishLoads();
      await finishLoads();

      expect(router.state.location.search).toBe('?tab=c');
      expect(focusedTab().textContent).toBe('Tab C');
      expect(router.state.navigation.state).toBe('idle');
    },
  );

  it('keeps the tab when a page without loaders saves', async () => {
    const { finishLoads, router } = renderPage({
      hasLoaders: false,
      isActionSlow: true,
      isSingleFetch: false,
    });

    await press('Save');
    await press('Tab B');
    await finishLoads();

    expect(router.state.location.search).toBe('?tab=b');
    expect(focusedTab().textContent).toBe('Tab B');
  });

  it.each(['Save', 'Refresh'])(
    'keeps the tab when %s follows while the action runs',
    async (next) => {
      const { finishLoads, router } = renderPage({ isActionSlow: true });

      await press('Save');
      await press('Tab B');
      await press(next);
      await finishLoads();
      await finishLoads();
      await finishLoads();

      expect(shown()).toStrictEqual({ page: '1', parent: '1', tab: 'Tab B' });
      expect(router.state.location.search).toBe('?tab=b');
    },
  );

  it.each([true, false])(
    'shows the error of a failing action, with loaders %s',
    async (hasLoaders) => {
      vi.spyOn(console, 'error').mockImplementation(() => {});

      const { finishLoads, router } = renderPage({
        hasLoaders,
        isActionFailing: true,
        isActionSlow: true,
      });

      await press('Save');
      await press('Tab B');
      await finishLoads();
      await finishLoads();

      expect(screen.getByText('Save failed')).not.toBeNull();
      expect(router.state.location.search).toBe('');
    },
  );

  it.each([
    { getContext: undefined, name: 'without a context' },
    {
      getContext: async () => new RouterContextProvider(),
      name: 'with an async context',
    },
  ])('keeps a choice in each of two strips, $name', async ({ getContext }) => {
    const { finishLoads, router } = renderPage({
      getContext,
      hasSideStrip: true,
      isActionSlow: true,
    });

    await press('Save');
    await press('Tab B');
    await press('Side two');
    await finishLoads();
    await finishLoads();
    await finishLoads();

    expect(router.state.location.search).toBe('?tab=b&side=two');
  });

  it.each([
    { choices: ['Tab A'], search: '', tab: 'Tab A' },
    { choices: ['Tab C'], search: '?tab=c', tab: 'Tab C' },
    { choices: ['Side two'], search: '?tab=b&side=two', tab: 'Tab B' },
    {
      choices: ['Tab C', 'Side two'],
      search: '?tab=c&side=two',
      tab: 'Tab C',
    },
  ])(
    'adds $choices, made during the reload, to a held Tab B',
    async ({ choices, search, tab }) => {
      const { finishLoads, router } = renderPage({
        hasSideStrip: true,
        isActionSlow: true,
      });

      await press('Save');
      await press('Tab B');
      await finishLoads();

      expect(router.state.navigation.state).toBe('loading');

      for (const choice of choices) {
        await press(choice);
      }

      const [openTab] = screen.getAllByRole('tab', { selected: true });

      expect(openTab?.textContent).toBe(tab);

      await finishLoads();
      await finishLoads();

      expect(router.state.location.search).toBe(search);
      expect(screen.getByTestId('page').textContent).toBe('1');
    },
  );

  it('keeps showing a tab held for a second save after the first one was let go', async () => {
    const { finishLoads, router } = renderPage({
      hasHelper: false,
      isActionSlow: true,
    });

    await press('Save');
    await press('Tab B');
    await finishLoads();
    await press('Tab A');
    await press('Save');
    await press('Tab C');
    await finishLoads();
    await finishLoads();

    expect(router.state.navigation.state).toBe('loading');
    expect(shown().tab).toBe('Tab C');

    await finishLoads();

    expect(shown().tab).toBe('Tab C');
    expect(router.state.location.search).toBe('?tab=c');
  });

  it('never shows the old tab before the URL has the new one', async () => {
    const { finishLoads } = renderPage({ isActionSlow: true });

    await press('Save');
    await press('Tab B');

    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      seen.push(focusedTab().textContent);
    });

    observer.observe(document.body, {
      attributeFilter: ['aria-selected'],
      subtree: true,
    });
    await finishLoads();
    await finishLoads();
    observer.disconnect();

    expect(shown().tab).toBe('Tab B');
    expect(seen).toStrictEqual([]);
  });
});
