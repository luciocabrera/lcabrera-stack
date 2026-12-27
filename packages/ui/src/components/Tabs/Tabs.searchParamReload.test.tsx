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
  RouterProvider,
  useFetcher,
  useLoaderData,
  useRevalidator,
} from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { shouldRevalidateTabChange } from '#ui/routing/shared/shouldRevalidateTabChange.util';

import { Tabs } from './Tabs.component';
import { focusedTab, TABS_FIXTURE as tabs } from './Tabs.fixtures';

type RenderArgs = {
  readonly hasHelper?: boolean;
  readonly isActionSlow?: boolean;
  readonly isParentSkipping?: boolean;
  readonly isSingleFetch?: boolean;
};

const HELPER = {
  shouldRevalidate: (args: ShouldRevalidateFunctionArgs) =>
    shouldRevalidateTabChange({ ...args, searchParam: 'tab' }),
};

const loadTogether: DataStrategyFunction = async ({ matches }) =>
  Object.fromEntries(
    await Promise.all(
      matches
        .filter((match) => match.shouldLoad)
        .map(async (match) => [match.route.id, await match.resolve()] as const),
    ),
  );

const press = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByText(name));
  });
};

const Page = () => {
  const fetcher = useFetcher();
  const { revalidate } = useRevalidator();

  return (
    <>
      <p data-testid='page'>{useLoaderData<number>()}</p>
      <Tabs searchParam='tab' tabs={tabs} />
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

const renderPage = ({
  hasHelper = true,
  isActionSlow = false,
  isParentSkipping = hasHelper,
  isSingleFetch = true,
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

    server.value = 1;

    return null;
  };
  const router = createMemoryRouter(
    [
      {
        ...(isParentSkipping && HELPER),
        children: [
          {
            ...(hasHelper && HELPER),
            action: save,
            element: <Page />,
            id: 'page',
            loader: pageLoader,
            path: '/page',
          },
          { element: 'Other', loader: load, path: '/other' },
          {
            action: async () => {
              await save();

              return new Response(null, {
                headers: { Location: '/other' },
                status: 302,
              });
            },
            path: '/redirect',
          },
        ],
        element: <Parent />,
        id: 'parent',
        loader: parentLoader,
      },
    ],
    {
      ...(isSingleFetch && { dataStrategy: loadTogether }),
      hydrationData: { loaderData: { page: 0, parent: 0 } },
      initialEntries: ['/page'],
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

  it('follows the URL again once the action is done', async () => {
    const { finishLoads, router } = renderPage({ isActionSlow: true });

    await press('Save');
    await press('Tab B');
    await finishLoads();
    await finishLoads();
    await act(() => router.navigate('/page?tab=c'));

    expect(shown().tab).toBe('Tab C');
  });

  it('goes where the action redirects', async () => {
    const { finishLoads, router } = renderPage({ isActionSlow: true });

    await press('Save and go');
    await press('Tab B');
    await finishLoads();
    await finishLoads();

    expect(createPath(router.state.location)).toBe('/other');
    expect(screen.queryByRole('tab')).toBeNull();
  });
});
