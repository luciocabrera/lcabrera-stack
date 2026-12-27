// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import {
  createMemoryRouter,
  createPath,
  Form,
  Link,
  RouterProvider,
  ScrollRestoration,
} from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useContainerScrollRestoration } from '#ui/components/AppShell/useContainerScrollRestoration.hook';

import { Tabs } from './Tabs.component';
import { TABS_FIXTURE as tabs } from './Tabs.fixtures';

type ChooseArgs = {
  readonly strip?: string;
  readonly tab: string;
};

type PageProps = {
  readonly children: ReactNode;
};

const choose = async ({ strip = 'Left', tab }: ChooseArgs) => {
  await act(async () => {
    fireEvent.click(
      within(screen.getByRole('tablist', { name: strip })).getByRole('tab', {
        name: tab,
      }),
    );
  });
};

const press = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByText(name));
  });
};

const WindowPage = ({ children }: PageProps) => (
  <>
    {children}
    <ScrollRestoration />
  </>
);

const ContainerPage = ({ children }: PageProps) => {
  const { containerRef, handleScroll } = useContainerScrollRestoration();

  return (
    <div onScroll={handleScroll} ref={containerRef}>
      {children}
    </div>
  );
};

const renderSlowPage = (entry: string) => {
  const gate = Promise.withResolvers<null>();
  const router = createMemoryRouter(
    [
      {
        action: () => gate.promise,
        element: (
          <>
            <Tabs label='Left' searchParam='left' tabs={tabs} />
            <Tabs label='Right' searchParam='right' tabs={tabs} />
            <Link to='/other'>Other page</Link>
            <Link to='?q=2&left=b'>Filter</Link>
            <Form action='/page' method='post'>
              <button type='submit'>Save</button>
            </Form>
          </>
        ),
        id: 'page',
        loader: () => gate.promise,
        path: '/page',
      },
      { element: 'Other', loader: () => gate.promise, path: '/other' },
    ],
    {
      hydrationData: { loaderData: { page: null } },
      initialEntries: ['/before', entry],
    },
  );

  render(<RouterProvider router={router} />);

  const finish = async () => {
    await act(async () => {
      gate.resolve(null);
    });

    expect(router.state.navigation.state).toBe('idle');

    return createPath(router.state.location);
  };

  return { finish, router };
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
});

describe('Tabs with searchParam and a hash that names an element', () => {
  it.each([
    { name: 'the window', Page: WindowPage },
    { name: 'a scroll container', Page: ContainerPage },
  ])('does not scroll $name to it on a choice', async ({ Page }) => {
    const scrollIntoView = vi.fn();
    const scrollTo = vi.spyOn(globalThis, 'scrollTo').mockReturnValue();

    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });

    const router = createMemoryRouter(
      [
        {
          element: (
            <Page>
              <h2 id='notes'>Notes</h2>
              <Tabs label='Left' searchParam='left' tabs={tabs} />
            </Page>
          ),
          path: '/page',
        },
      ],
      { initialEntries: ['/page?q=1'] },
    );

    render(<RouterProvider router={router} />);
    await act(() => router.navigate('/page?q=1#notes'));

    expect(scrollIntoView).toHaveBeenCalledOnce();

    scrollIntoView.mockClear();
    scrollTo.mockClear();
    await choose({ tab: 'Tab B' });

    expect(createPath(router.state.location)).toBe('/page?q=1&left=b');
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('Tabs with searchParam while a navigation is pending', () => {
  it.each([
    { expected: '/page?left=b', last: 'Tab B', name: 'the open tab' },
    { expected: '/page', last: 'Tab A', name: 'the default tab' },
    { expected: '/page?left=c', last: 'Tab C', name: 'the pending tab' },
  ])('ends on $name when it is chosen last', async ({ expected, last }) => {
    const { finish } = renderSlowPage('/page?left=b');

    await choose({ tab: 'Tab C' });
    await choose({ tab: last });

    expect(await finish()).toBe(expected);
  });

  it('does not navigate again when the pending tab is chosen', async () => {
    const { router } = renderSlowPage('/page?left=b');

    await choose({ tab: 'Tab C' });

    const pending = router.state.navigation;

    await choose({ tab: 'Tab C' });

    expect(router.state.navigation).toBe(pending);
  });

  it('keeps the pending choice of another strip', async () => {
    const { finish } = renderSlowPage('/page');

    await choose({ tab: 'Tab B' });
    await choose({ strip: 'Right', tab: 'Tab C' });

    expect(await finish()).toBe('/page?left=b&right=c');
  });

  it('keeps a pending link on the page, and its history entry', async () => {
    const { finish, router } = renderSlowPage('/page?left=b');

    await press('Filter');
    await choose({ tab: 'Tab C' });

    expect(await finish()).toBe('/page?q=2&left=c');

    await act(() => router.navigate(-1));

    expect(createPath(router.state.location)).toBe('/page?left=b');
  });

  it.each([
    { expected: '/page?left=b', tab: 'Tab B' },
    { expected: '/page?left=c', tab: 'Tab C' },
  ])(
    'stays on the page when $tab is chosen after a link to another page',
    async ({ expected, tab }) => {
      const { finish } = renderSlowPage('/page?left=b');

      await press('Other page');
      await choose({ tab });

      expect(await finish()).toBe(expected);
    },
  );

  it('does not interrupt a running action when the open tab is chosen', async () => {
    const { router } = renderSlowPage('/page?left=b');

    await press('Save');

    const pending = router.state.navigation;

    expect(pending.state).toBe('submitting');

    await choose({ tab: 'Tab B' });

    expect(router.state.navigation).toBe(pending);
  });
});
