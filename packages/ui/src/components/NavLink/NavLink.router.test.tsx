// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { createRoutesStub, MemoryRouter, useSearchParams } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { expectServerMarkupMatchesClient } from '#ui/utils/tests/expectServerMarkupMatchesClient.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { NavLink } from './NavLink.component';
import { linkItemStyles } from './NavLink.stylex';

afterEach(cleanup);

const DocsPage = () => <p>Docs page</p>;

const GuidePage = () => <p>Guide page</p>;

const InlineLinksPage = () => (
  <p>
    Read the{' '}
    <NavLink to='/docs' variant='inline'>
      docs
    </NavLink>{' '}
    or the{' '}
    <NavLink to='/guide' variant='inline'>
      guide
    </NavLink>
    .
  </p>
);

const UntabbableDocsLink = () => (
  <NavLink tabIndex={-1} to='/docs' variant='inline'>
    docs
  </NavLink>
);

const ForcedActiveLink = () => (
  <NavLink isActive to='/elsewhere' variant='inline'>
    elsewhere
  </NavLink>
);

const MatchOptionsLink = () => (
  <NavLink caseSensitive end isActive={false} to='/docs' variant='inline'>
    docs
  </NavLink>
);

const renderInlineLinks = async (path: string) => {
  const Stub = createRoutesStub([
    {
      children: [
        { Component: DocsPage, path: 'docs' },
        { Component: GuidePage, path: 'guide' },
      ],
      Component: InlineLinksPage,
      path: '/',
    },
  ]);

  render(<Stub initialEntries={[path]} />);
  await screen.findByRole('link', { name: 'docs' });
};

describe('NavLink inline under a data router', () => {
  it('marks only the link to the current route as the current page', async () => {
    await renderInlineLinks('/docs');

    const docs = screen.getByRole('link', { name: 'docs' });
    const guide = screen.getByRole('link', { name: 'guide' });

    expect(docs.getAttribute('href')).toBe('/docs');
    expect(docs.getAttribute('aria-current')).toBe('page');
    expect(guide.getAttribute('aria-current')).toBeNull();
    expect(
      hasStylexStyle({ element: docs, style: linkItemStyles.inline.active }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: guide, style: linkItemStyles.inline.active }),
    ).toBe(false);
    expect(
      hasStylexStyle({ element: guide, style: linkItemStyles.inline.link }),
    ).toBe(true);
  });

  it('is an ordinary focusable link', async () => {
    await renderInlineLinks('/guide');

    const docs = screen.getByRole('link', { name: 'docs' });
    docs.focus();

    expect(document.activeElement).toBe(docs);
  });

  it('can leave the tab order when a containing cell holds the single tab stop', async () => {
    const Stub = createRoutesStub([
      {
        Component: UntabbableDocsLink,
        path: '/',
      },
    ]);

    render(<Stub />);

    const link = await screen.findByRole('link', { name: 'docs' });

    expect(link.getAttribute('tabindex')).toBe('-1');
  });

  it('throws when rendered outside a router', () => {
    expect(() =>
      render(
        <NavLink to='/docs' variant='inline'>
          docs
        </NavLink>,
      ),
    ).toThrow(/<Router>/);
  });

  it('renders the same markup on the server as on the client', () => {
    expectServerMarkupMatchesClient(
      <MemoryRouter initialEntries={['/docs']}>
        <NavLink to='/docs' variant='inline' viewTransition>
          docs
        </NavLink>
      </MemoryRouter>,
    );
  });
});

const VIEWS = ['a', 'b'] as const;

const ViewPicker = () => {
  const [params] = useSearchParams();
  const current = params.get('view');

  return (
    <nav aria-label='Views'>
      {VIEWS.map((view) => (
        <NavLink
          isActive={view === current}
          key={view}
          to={`?view=${view}`}
          variant='inline'
        >
          {`view ${view}`}
        </NavLink>
      ))}
    </nav>
  );
};

const renderViewPicker = async (path: string) => {
  const Stub = createRoutesStub([{ Component: ViewPicker, path: '/views' }]);

  render(<Stub initialEntries={[path]} />);
  await screen.findByRole('link', { name: 'view a' });
};

describe('NavLink isActive under a data router', () => {
  it('marks the overridden link current where the pathname alone matches every link', async () => {
    await renderViewPicker('/views?view=b');

    const first = screen.getByRole('link', { name: 'view a' });
    const second = screen.getByRole('link', { name: 'view b' });

    expect(first.getAttribute('href')).toBe('/views?view=a');
    expect(first.getAttribute('aria-current')).toBeNull();
    expect(second.getAttribute('aria-current')).toBe('page');
    expect(
      hasStylexStyle({ element: second, style: linkItemStyles.inline.active }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element: first, style: linkItemStyles.inline.active }),
    ).toBe(false);
    expect(
      [first, second].some((link) =>
        hasStylexStyle({ element: link, style: linkItemStyles.inline.pending }),
      ),
    ).toBe(false);
  });

  it('follows the override when the location changes', async () => {
    await renderViewPicker('/views?view=b');

    fireEvent.click(screen.getByRole('link', { name: 'view a' }));

    await waitFor(() => {
      expect(
        screen
          .getByRole('link', { name: 'view a' })
          .getAttribute('aria-current'),
      ).toBe('page');
    });
    expect(
      screen.getByRole('link', { name: 'view b' }).getAttribute('aria-current'),
    ).toBeNull();
  });

  it('marks no link when the override is false for all of them', async () => {
    await renderViewPicker('/views');

    expect(
      screen
        .getAllByRole('link')
        .filter((link) => link.hasAttribute('aria-current')),
    ).toHaveLength(0);
  });

  it('marks a link the router would not match when the override says so', async () => {
    const Stub = createRoutesStub([
      {
        Component: ForcedActiveLink,
        path: '/here',
      },
    ]);

    render(<Stub initialEntries={['/here']} />);

    const link = await screen.findByRole('link', { name: 'elsewhere' });

    expect(link.getAttribute('aria-current')).toBe('page');
  });

  it('keeps the router match options off the rendered anchor', async () => {
    const Stub = createRoutesStub([
      {
        Component: MatchOptionsLink,
        path: '/docs',
      },
    ]);

    render(<Stub initialEntries={['/docs']} />);

    const link = await screen.findByRole('link', { name: 'docs' });

    expect(
      link
        .getAttributeNames()
        .toSorted((left, right) => left.localeCompare(right)),
    ).toEqual(['class', 'data-discover', 'href']);
  });

  it('renders an overridden link the same on the server as on the client', () => {
    expectServerMarkupMatchesClient(
      <MemoryRouter initialEntries={['/views?view=a']}>
        <NavLink isActive to='?view=a' variant='inline'>
          view a
        </NavLink>
      </MemoryRouter>,
    );
  });
});

const OFF_SITE_URL = 'https://other.example/chat';

const ChatLink = () => (
  <NavLink opensInNewTab to={OFF_SITE_URL} variant='inline'>
    Chat
  </NavLink>
);

const SameTabChatLink = () => <NavLink to={OFF_SITE_URL}>Chat</NavLink>;

const ChatLinkWithRel = () => (
  <NavLink opensInNewTab rel='external noopener' to={OFF_SITE_URL}>
    Chat
  </NavLink>
);

const ChatLinkWithTarget = () => (
  <NavLink opensInNewTab target='chat' to={OFF_SITE_URL}>
    Chat
  </NavLink>
);

const OverriddenNewTabLink = () => (
  <NavLink isActive={false} opensInNewTab to='/docs'>
    docs
  </NavLink>
);

const LabelledChatLink = () => (
  <NavLink aria-label='Chat' opensInNewTab to={OFF_SITE_URL}>
    <span aria-hidden>icon</span>
  </NavLink>
);

const LabelledOverriddenChatLink = () => (
  <NavLink aria-label='Chat' isActive={false} opensInNewTab to='/chat'>
    <span aria-hidden>icon</span>
  </NavLink>
);

const NoPage = () => undefined;

const OffSiteLink = () => (
  <NavLink to='https://other.example/' variant='inline'>
    other
  </NavLink>
);

const ForcedActiveOffSiteLink = () => (
  <NavLink isActive to={OFF_SITE_URL} variant='inline'>
    other
  </NavLink>
);

const renderAt = async ({
  Component,
  path,
}: {
  readonly Component: () => ReactNode;
  readonly path: string;
}) => {
  const Stub = createRoutesStub([{ Component, path: '*' }]);

  render(<Stub initialEntries={[path]} />);

  return screen.findByRole('link');
};

describe('NavLink opensInNewTab', () => {
  it('opens a new tab without the opener or the referrer only when asked', async () => {
    const link = await renderAt({ Component: ChatLink, path: '/' });

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');

    cleanup();

    const plain = await renderAt({
      Component: SameTabChatLink,
      path: '/',
    });

    expect(plain.hasAttribute('target')).toBe(false);
    expect(plain.hasAttribute('rel')).toBe(false);
    expect(plain.textContent).toBe('Chat');
  });

  it('adds a caller rel to the defaults and still opens a new tab', async () => {
    const link = await renderAt({
      Component: ChatLinkWithRel,
      path: '/',
    });

    expect(link.getAttribute('rel')).toBe('noopener noreferrer external');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('keeps a caller target and still drops the opener and the referrer', async () => {
    const link = await renderAt({
      Component: ChatLinkWithTarget,
      path: '/',
    });

    expect(link.getAttribute('target')).toBe('chat');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('says in its accessible name that it opens a new tab, in a visually hidden hint', async () => {
    const link = await renderAt({ Component: ChatLink, path: '/' });
    const hint = within(link).getByText('(Opens in a new tab)');

    expect(link.textContent).toBe('Chat (Opens in a new tab)');
    expect(
      screen.getByRole('link', { name: /^Chat ?\(Opens in a new tab\)$/u }),
    ).toBe(link);
    expect(
      hasStylexStyle({ element: hint, style: accessibility.visuallyHidden }),
    ).toBe(true);
  });

  it('reads the hint from the translations', async () => {
    const Stub = createRoutesStub([{ Component: ChatLink, path: '/' }]);

    render(
      <TranslationsProvider
        translations={{ navigation: { opensInNewTab: 'Neues Fenster' } }}
      >
        <Stub />
      </TranslationsProvider>,
    );

    const link = await screen.findByRole('link', {
      name: /^Chat ?\(Neues Fenster\)$/u,
    });

    expect(link.textContent).toBe('Chat (Neues Fenster)');
  });

  it('appends the hint to an aria-label on the router-matched link', async () => {
    await renderAt({ Component: LabelledChatLink, path: '/' });

    expect(
      screen.getByRole('link', { name: 'Chat (Opens in a new tab)' }),
    ).toBeDefined();
  });

  it('appends the hint to an aria-label on the overridden link', async () => {
    await renderAt({ Component: LabelledOverriddenChatLink, path: '/' });

    expect(
      screen.getByRole('link', { name: 'Chat (Opens in a new tab)' }),
    ).toBeDefined();
  });

  it('carries the hint on the overridden link too', async () => {
    const link = await renderAt({
      Component: OverriddenNewTabLink,
      path: '/',
    });

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(within(link).getByText('(Opens in a new tab)')).toBeDefined();
  });
});

describe('NavLink to another origin', () => {
  it('is never the current page when the router would match it', async () => {
    const Stub = createRoutesStub([
      {
        children: [{ Component: NoPage, path: '*' }],
        Component: OffSiteLink,
        path: '/',
      },
    ]);

    render(<Stub initialEntries={['/https:/other.example/']} />);

    const link = await screen.findByRole('link');

    expect(link.getAttribute('href')).toBe('https://other.example/');
    expect(link.getAttribute('aria-current')).toBeNull();
    expect(
      hasStylexStyle({ element: link, style: linkItemStyles.inline.active }),
    ).toBe(false);
  });

  it('is never the current page when the override says so', async () => {
    const link = await renderAt({
      Component: ForcedActiveOffSiteLink,
      path: '/',
    });

    expect(link.getAttribute('aria-current')).toBeNull();
    expect(
      hasStylexStyle({ element: link, style: linkItemStyles.inline.active }),
    ).toBe(false);
  });
});
