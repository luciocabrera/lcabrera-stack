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

  it('keeps the item aria-label over the label when compact', () => {
    expect(renderLink(true).getAttribute('aria-label')).toBe(
      'View the site. Opens in a new tab',
    );
  });
});
