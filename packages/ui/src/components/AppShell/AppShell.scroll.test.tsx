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
});
