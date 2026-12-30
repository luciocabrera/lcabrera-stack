// @vitest-environment jsdom

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  createMemoryRouter,
  createPath,
  Form,
  Link,
  RouterProvider,
  useLocation,
} from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { AppConfigProvider } from '#ui/contexts/AppConfigContext';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

vi.mock('#ui/components/AppNavigation', () => ({
  AppNavigation: () => <nav data-testid='app-navigation' />,
}));

vi.mock('#ui/components/NotificationCenter', () => ({
  NotificationCenter: () => null,
}));

import { AppShell } from './AppShell.component';

const Shell = () => (
  <AppConfigProvider getNavigationItems={() => []}>
    <TranslationsProvider>
      <AppShell />
    </TranslationsProvider>
  </AppConfigProvider>
);

const CurrentPath = () => (
  <output data-testid='current-path'>{createPath(useLocation())}</output>
);

const ListPage = () => (
  <>
    <CurrentPath />
    <Link to='/detail'>Open detail</Link>
    <Link replace to='/detail'>
      Replace with detail
    </Link>
    <Link preventScrollReset to='/detail'>
      Open detail in place
    </Link>
    <Link to='/detail#totals'>Open detail totals</Link>
    <Link to='/list?status=open'>Filter open</Link>
    <Form method='post'>
      <button type='submit'>Save</button>
    </Form>
  </>
);

const DetailPage = () => (
  <>
    <CurrentPath />
    <Link to='/list'>Back to list</Link>
    <section id='totals'>Totals</section>
  </>
);

type FollowLinkArgs = {
  readonly link: string;
  readonly to: string;
};

type GoArgs = {
  readonly delta: number;
  readonly router: Router;
  readonly to: string;
};

type Router = ReturnType<typeof createMemoryRouter>;

const waitForPath = async (path: string) => {
  await waitFor(() => {
    expect(screen.getByTestId('current-path').textContent).toBe(path);
  });
};

const createShellRouter = () =>
  createMemoryRouter(
    [
      {
        children: [
          { action: () => null, element: <ListPage />, path: 'list' },
          { element: <DetailPage />, path: 'detail' },
        ],
        element: <Shell />,
        path: '/',
      },
    ],
    { initialEntries: ['/list'] },
  );

const mountShell = async () => {
  const router = createShellRouter();

  render(<RouterProvider router={router} />);
  await waitForPath('/list');

  return router;
};

const getContainer = () => {
  const container = screen.getByRole('main').parentElement;

  if (!container) throw new Error('main has no scroll container');

  return container;
};

const hydrateShellScrolledTo = async (top: number) => {
  const root = document.createElement('div');
  const router = createShellRouter();
  const onRecoverableError = vi.fn();

  root.innerHTML = renderToString(
    <RouterProvider router={createShellRouter()} />,
  );
  document.body.append(root);
  getContainer().scrollTop = top;

  render(<RouterProvider router={router} />, {
    container: root,
    hydrate: true,
    onRecoverableError,
  });
  await waitForPath('/list');

  expect(onRecoverableError).not.toHaveBeenCalled();

  return router;
};

const scrollContainerTo = (top: number) => {
  const container = getContainer();

  container.scrollTop = top;
  fireEvent.scroll(container);
};

const followLink = async ({ link, to }: FollowLinkArgs) => {
  fireEvent.click(screen.getByRole('link', { name: link }));
  await waitForPath(to);
};

const go = async ({ delta, router, to }: GoArgs) => {
  await act(async () => {
    await router.navigate(delta);
  });
  await waitForPath(to);
};

const expectTopAfter = async (args: FollowLinkArgs) => {
  await followLink(args);

  expect(getContainer().scrollTop).toBe(0);
};

/** jsdom has no layout, so this gives the container the clamping of a browser. */
const limitScrollTo = (initialMax: number) => {
  const container = getContainer();
  let max = initialMax;
  let top = container.scrollTop;

  Object.defineProperties(container, {
    scrollHeight: {
      configurable: true,
      get: () => max,
    },
    scrollTop: {
      configurable: true,
      get: () => top,
      set: (next: number) => {
        top = Math.min(next, max);
      },
    },
  });

  return async (nextMax: number) => {
    max = nextMax;
    top = Math.min(top, max);
    await act(async () => {
      screen.getByRole('main').append(document.createElement('p'));
      await Promise.resolve();
    });
  };
};

const leaveListAt = async (top: number) => {
  const router = await mountShell();

  scrollContainerTo(top);
  await followLink({ link: 'Open detail', to: '/detail' });

  return router;
};

const returnToShortList = async () => {
  const router = await leaveListAt(900);
  const growTo = limitScrollTo(300);

  await go({ delta: -1, router, to: '/list' });
  fireEvent.scroll(getContainer());

  expect(getContainer().scrollTop).toBe(300);

  return { growTo, router };
};

const returnToPlaceholders = async () => {
  const router = await leaveListAt(200);
  const growTo = limitScrollTo(300);

  await go({ delta: -1, router, to: '/list' });

  expect(getContainer().scrollTop).toBe(200);

  return { growTo };
};

describe('AppShell scroll container', () => {
  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it.each(['Open detail', 'Replace with detail'])(
    'starts a new pathname at the top after the link %j',
    async (link) => {
      await mountShell();
      scrollContainerTo(109);

      await expectTopAfter({ link, to: '/detail' });
    },
  );

  it('scrolls the hash target into view instead of resetting to the top', async () => {
    const scrollIntoView = vi.fn<(this: Element) => void>();

    Object.defineProperty(Element.prototype, 'scrollIntoView', {
      configurable: true,
      value: scrollIntoView,
    });

    await mountShell();
    scrollContainerTo(109);

    await followLink({ link: 'Open detail totals', to: '/detail#totals' });

    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView.mock.contexts[0]).toBe(
      document.getElementById('totals'),
    );
    expect(getContainer().scrollTop).toBe(109);
  });

  it('restores the offset each history entry had on back and forward', async () => {
    const router = await mountShell();
    scrollContainerTo(300);
    await followLink({ link: 'Open detail', to: '/detail' });
    scrollContainerTo(120);

    await go({ delta: -1, router, to: '/list' });

    expect(getContainer().scrollTop).toBe(300);

    await go({ delta: 1, router, to: '/detail' });

    expect(getContainer().scrollTop).toBe(120);
  });

  it('keeps an offset scrolled to before hydration, and restores it on back', async () => {
    const router = await hydrateShellScrolledTo(250);

    expect(getContainer().scrollTop).toBe(250);

    await expectTopAfter({ link: 'Open detail', to: '/detail' });
    await go({ delta: -1, router, to: '/list' });

    expect(getContainer().scrollTop).toBe(250);
  });

  it('restores an entry whose offset no scroll recorded', async () => {
    const router = await mountShell();
    scrollContainerTo(200);
    await followLink({ link: 'Filter open', to: '/list?status=open' });
    await followLink({ link: 'Open detail', to: '/detail' });
    scrollContainerTo(50);

    await go({ delta: -1, router, to: '/list?status=open' });

    expect(getContainer().scrollTop).toBe(200);
  });

  it('keeps the offset when only the search changes, and resets on a new pathname', async () => {
    await mountShell();
    scrollContainerTo(200);

    await followLink({ link: 'Filter open', to: '/list?status=open' });

    expect(getContainer().scrollTop).toBe(200);

    await expectTopAfter({ link: 'Open detail', to: '/detail' });
  });

  it('keeps the offset across a link with preventScrollReset, and resets on one without it', async () => {
    await mountShell();
    scrollContainerTo(200);

    await followLink({ link: 'Open detail in place', to: '/detail' });

    expect(getContainer().scrollTop).toBe(200);

    await expectTopAfter({ link: 'Back to list', to: '/list' });
  });

  it('keeps the offset across a form submission whose action does not redirect, and resets on a link after it', async () => {
    const router = await mountShell();
    const { key } = router.state.location;
    scrollContainerTo(200);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => {
      expect(router.state.location.key).not.toBe(key);
    });

    expect(getContainer().scrollTop).toBe(200);

    await expectTopAfter({ link: 'Open detail', to: '/detail' });
  });

  it('follows a list that loads its pages again until the offset is reached', async () => {
    const { growTo } = await returnToShortList();

    await growTo(600);

    expect(getContainer().scrollTop).toBe(600);

    await growTo(1200);

    expect(getContainer().scrollTop).toBe(900);

    fireEvent.wheel(getContainer());
    scrollContainerTo(100);
    await growTo(1500);

    expect(getContainer().scrollTop).toBe(100);
  });

  it('keeps an offset the placeholders reach when the rows replace them', async () => {
    const { growTo } = await returnToPlaceholders();

    await growTo(0);
    fireEvent.scroll(getContainer());

    expect(getContainer().scrollTop).toBe(0);

    await growTo(1200);

    expect(getContainer().scrollTop).toBe(200);
  });

  it('leaves the page where code scrolls it once the offset is reached', async () => {
    const { growTo } = await returnToPlaceholders();

    scrollContainerTo(50);
    await growTo(1200);

    expect(getContainer().scrollTop).toBe(50);
  });

  it.each(['keyDown', 'pointerDown', 'touchStart', 'wheel'] as const)(
    'leaves the list where it is after the reader acts with %s',
    async (event) => {
      const { growTo, router } = await returnToShortList();

      fireEvent[event](getContainer());
      await growTo(1200);

      expect(getContainer().scrollTop).toBe(300);

      await followLink({ link: 'Open detail', to: '/detail' });
      await go({ delta: -1, router, to: '/list' });

      expect(getContainer().scrollTop).toBe(300);
    },
  );

  it('keeps the saved offset for a later return while the list is still short', async () => {
    const { growTo, router } = await returnToShortList();

    await go({ delta: 1, router, to: '/detail' });
    await growTo(1200);

    expect(getContainer().scrollTop).toBe(0);

    await go({ delta: -1, router, to: '/list' });

    expect(getContainer().scrollTop).toBe(900);
  });

  it('goes on following when the page loads its data again', async () => {
    const { growTo, router } = await returnToShortList();

    await act(async () => {
      await router.revalidate();
    });
    await growTo(1200);

    expect(getContainer().scrollTop).toBe(900);
  });

  it('stops following when the shell goes away', async () => {
    await returnToShortList();
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect');

    cleanup();

    expect(disconnect).toHaveBeenCalled();
    disconnect.mockRestore();
  });
});
