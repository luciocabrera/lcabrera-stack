// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { NavbarLinkConfig } from '../Navbar.types';

import { NavbarItem } from './NavbarItem.component';

afterEach(cleanup);

const SITE_LINK: NavbarLinkConfig = {
  'aria-label': 'View the site. Opens in a new tab',
  label: 'View the site',
  rel: 'noopener',
  target: '_blank',
  to: '/',
  type: 'link',
};

const renderLink = (isCompact: boolean) => {
  render(
    <MemoryRouter>
      <ul>
        <NavbarItem
          isCompact={isCompact}
          item={SITE_LINK}
          orientation='vertical'
          size='md'
        />
      </ul>
    </MemoryRouter>,
  );

  return screen.getByRole('link');
};

describe('NavbarItem link', () => {
  it('passes the router link props of its item to the anchor', () => {
    const link = renderLink(false);

    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener');
    expect(link.getAttribute('aria-label')).toBe(
      'View the site. Opens in a new tab',
    );
  });

  it('opens a link item in a new tab with the hint when the item asks for it', () => {
    render(
      <MemoryRouter>
        <ul>
          <NavbarItem
            isCompact={false}
            item={{
              label: 'Chat',
              opensInNewTab: true,
              to: 'https://other.example/chat',
              type: 'link',
            }}
            orientation='vertical'
            size='md'
          />
        </ul>
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', {
      name: /^Chat ?\(Opens in a new tab\)$/u,
    });

    expect(link.textContent).toBe('Chat (Opens in a new tab)');
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('announces the new-tab hint on a compact link item', () => {
    render(
      <MemoryRouter>
        <ul>
          <NavbarItem
            isCompact
            item={{
              label: 'Chat',
              opensInNewTab: true,
              to: 'https://other.example/chat',
              type: 'link',
            }}
            orientation='vertical'
            size='md'
          />
        </ul>
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('link', { name: 'Chat (Opens in a new tab)' }),
    ).toBeDefined();
  });

  it('keeps the item aria-label over the label when compact', () => {
    expect(renderLink(true).getAttribute('aria-label')).toBe(
      'View the site. Opens in a new tab',
    );
  });
});
