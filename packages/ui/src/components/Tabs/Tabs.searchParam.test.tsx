// @vitest-environment jsdom

import type { InitialEntry } from 'react-router';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router';
import {
  afterEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import { shouldRevalidateTabChange } from '#ui/routing/shared/shouldRevalidateTabChange.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { TabsProps } from './Tabs.types';

import { Tabs } from './Tabs.component';
import { focusedTab, TABS_FIXTURE as tabs } from './Tabs.fixtures';

type RenderAtArgs = {
  readonly defaultSelectedTab?: string;
  readonly entry: InitialEntry;
  readonly onSelectTab?: (tabKey: string) => void;
};

const renderAt = ({ entry, ...props }: RenderAtArgs) => {
  const router = createMemoryRouter(
    [{ element: <Tabs {...props} searchParam='tab' tabs={tabs} />, path: '*' }],
    { initialEntries: ['/before', entry] },
  );
  const onNavigate = vi.fn();

  render(<RouterProvider router={router} />);
  router.subscribe(onNavigate);

  return { onNavigate, router };
};

const choose = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole('tab', { name }));
  });
};

const openTab = () => focusedTab().textContent;

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('Tabs with searchParam, reading the URL', () => {
  it.each([
    { entry: '/page?tab=b', expected: 'Tab B', name: 'the tab it names' },
    { entry: '/page', expected: 'Tab C', name: 'the default without it' },
    {
      entry: '/page?tab=gone',
      expected: 'Tab C',
      name: 'the default for an unknown tab',
    },
    { entry: '/page?tab=', expected: 'Tab C', name: 'the default when empty' },
    {
      entry: '/page?view=b',
      expected: 'Tab C',
      name: 'the default when only another parameter names a tab',
    },
  ])('opens $name', ({ entry, expected }) => {
    renderAt({ defaultSelectedTab: 'c', entry });

    expect(openTab()).toBe(expected);
  });

  it.each([undefined, 'gone'])(
    'opens the first tab with defaultSelectedTab %s',
    (defaultSelectedTab) => {
      renderAt({ defaultSelectedTab, entry: '/page?tab=nope' });

      expect(openTab()).toBe('Tab A');
    },
  );

  it('follows a navigation that names another tab', async () => {
    const { router } = renderAt({ entry: '/page?tab=b' });

    await act(() => router.navigate('/page?tab=c'));

    expect(openTab()).toBe('Tab C');
  });

  it('renders no open tab when it has none', () => {
    render(
      <MemoryRouter>
        <Tabs searchParam='tab' tabs={[]} />
      </MemoryRouter>,
    );

    expect(screen.queryByRole('tab')).toBeNull();
    expect(screen.getByRole('tablist')).not.toBeNull();
  });

  it('opens the tab in the server markup, and hydrates it without a mismatch', async () => {
    const tree = (
      <MemoryRouter initialEntries={['/page?tab=b']}>
        <Tabs searchParam='tab' tabs={tabs} />
      </MemoryRouter>
    );
    const container = renderServerMarkup(tree);
    const serverTab = openTab();
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(serverTab).toBe('Tab B');
    expect(openTab()).toBe('Tab B');
    expect(onRecoverableError).not.toHaveBeenCalled();

    unmount();
  });
});

describe('Tabs with searchParam, writing the URL', () => {
  it('replaces the entry, keeps the state and the other parameters, and removes the hash', async () => {
    const { router } = renderAt({
      entry: {
        hash: '#notes',
        pathname: '/page',
        search: '?q=a+b&tab=b&page=2',
        state: { from: 'list' },
      },
    });

    await choose('Tab C');

    expect(openTab()).toBe('Tab C');
    expect(router.state.location).toMatchObject({
      hash: '',
      pathname: '/page',
      search: '?q=a+b&tab=c&page=2',
      state: { from: 'list' },
    });
    expect(router.state.historyAction).toBe('REPLACE');
    expect(router.state.preventScrollReset).toBe(true);

    await act(() => router.navigate(-1));

    expect(router.state.location.pathname).toBe('/before');
  });

  it.each([
    { defaultSelectedTab: undefined, name: 'Tab A' },
    { defaultSelectedTab: 'gone', name: 'Tab A' },
    { defaultSelectedTab: 'c', name: 'Tab C' },
  ])(
    'removes the parameter when $name is the default and is chosen',
    async ({ defaultSelectedTab, name }) => {
      const { router } = renderAt({
        defaultSelectedTab,
        entry: '/page?tab=b&page=2',
      });

      await choose(name);

      expect(openTab()).toBe(name);
      expect(router.state.location.search).toBe('?page=2');
    },
  );

  it('writes the first tab when another one is the default', async () => {
    const { router } = renderAt({ defaultSelectedTab: 'c', entry: '/page' });

    await choose('Tab A');

    expect(openTab()).toBe('Tab A');
    expect(router.state.location.search).toBe('?tab=a');
  });

  it('writes the tab an arrow key moves to', async () => {
    const { router } = renderAt({ entry: '/page' });

    await act(async () => {
      fireEvent.keyDown(focusedTab(), { key: 'ArrowRight' });
    });

    expect(openTab()).toBe('Tab B');
    expect(router.state.location.search).toBe('?tab=b');
  });

  it('follows the URL again after a choice', async () => {
    const { router } = renderAt({ entry: '/page' });

    await choose('Tab B');
    await act(() => router.navigate('/page?tab=c'));

    expect(openTab()).toBe('Tab C');
  });

  it('does not navigate when the open tab is chosen again', async () => {
    const onSelectTab = vi.fn();
    const { onNavigate } = renderAt({ entry: '/page?tab=b', onSelectTab });

    await choose('Tab B');

    expect(onNavigate).not.toHaveBeenCalled();
    expect(onSelectTab).toHaveBeenCalledExactlyOnceWith('b');
  });

  it('writes the tab under a router that takes no loaders', async () => {
    render(
      <MemoryRouter initialEntries={['/page?tab=b']}>
        <Tabs searchParam='tab' tabs={tabs} />
      </MemoryRouter>,
    );

    await choose('Tab C');

    expect(openTab()).toBe('Tab C');
  });

  it('calls onSelectTab with the chosen tab', async () => {
    const onSelectTab = vi.fn();

    renderAt({ entry: '/page', onSelectTab });
    await choose('Tab B');

    expect(onSelectTab).toHaveBeenCalledExactlyOnceWith('b');
  });
});

describe('Tabs with searchParam and route loaders', () => {
  it.each([
    { expected: [1, 1], hasHelper: true },
    { expected: [2, 2], hasHelper: false },
  ])(
    'runs the parent and child loaders $expected times over a tab change with the helper $hasHelper',
    async ({ expected, hasHelper }) => {
      const parentLoader = vi.fn(() => 'parent');
      const childLoader = vi.fn(() => 'child');
      const revalidation = hasHelper
        ? {
            shouldRevalidate: (
              args: Omit<
                Parameters<typeof shouldRevalidateTabChange>[0],
                'searchParam'
              >,
            ) => shouldRevalidateTabChange({ ...args, searchParam: 'tab' }),
          }
        : {};
      const router = createMemoryRouter(
        [
          {
            ...revalidation,
            children: [
              {
                ...revalidation,
                element: <Tabs searchParam='tab' tabs={tabs} />,
                index: true,
                loader: childLoader,
              },
            ],
            HydrateFallback: () => undefined,
            loader: parentLoader,
            path: '/page',
          },
        ],
        { initialEntries: ['/page'] },
      );

      render(<RouterProvider router={router} />);
      await screen.findByRole('tab', { name: 'Tab B' });
      await choose('Tab B');
      await waitFor(() => {
        expect(openTab()).toBe('Tab B');
      });

      expect(router.state.location.search).toBe('?tab=b');

      expect([
        parentLoader.mock.calls.length,
        childLoader.mock.calls.length,
      ]).toStrictEqual(expected);

      await act(() => router.revalidate());

      expect([
        parentLoader.mock.calls.length,
        childLoader.mock.calls.length,
      ]).toStrictEqual(expected.map((count) => count + 1));
    },
  );
});

describe('Tabs and the router', () => {
  it('needs a router with searchParam', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => render(<Tabs searchParam='tab' tabs={tabs} />)).toThrow(
      /<Router>/,
    );
  });

  it('needs none without searchParam, and leaves the URL alone inside one', async () => {
    const router = createMemoryRouter(
      [{ element: <Tabs tabs={tabs} />, path: '*' }],
      { initialEntries: ['/page?tab=c'] },
    );
    const { unmount } = render(<Tabs tabs={tabs} />);

    await choose('Tab B');

    expect(openTab()).toBe('Tab B');

    unmount();
    render(<RouterProvider router={router} />);
    await choose('Tab B');

    expect(openTab()).toBe('Tab B');
    expect(router.state.location.search).toBe('?tab=c');
  });

  it('takes searchParam or selectedTab, not both', () => {
    type Both = {
      readonly searchParam: string;
      readonly selectedTab: string;
      readonly tabs: TabsProps['tabs'];
    };

    expectTypeOf<Omit<Both, 'selectedTab'>>().toExtend<TabsProps>();
    expectTypeOf<Omit<Both, 'searchParam'>>().toExtend<TabsProps>();
    expectTypeOf<Both>().not.toExtend<TabsProps>();
  });
});
