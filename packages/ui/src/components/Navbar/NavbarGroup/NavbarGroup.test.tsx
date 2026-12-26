// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { GlobalSettingsProvider } from '#ui/contexts/GlobalSettingsContext';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import type { NavbarItemConfig, NavbarProps } from '../Navbar.types';

import { Navbar } from '../Navbar.component';
import { groupStyles } from './NavbarGroup.stylex';

const toGroup = (label: string): NavbarItemConfig => ({
  id: label,
  items: [{ label: `${label} link`, to: `/${label}`, type: 'link' }],
  label,
  type: 'group',
});

const HOME: NavbarItemConfig = { label: 'Home', to: '/', type: 'link' };

const renderNavbar = (props: NavbarProps) => {
  const element = (
    <GlobalSettingsProvider>
      <Navbar aria-label='Main' {...props} />
    </GlobalSettingsProvider>
  );

  render(
    <RouterProvider router={createMemoryRouter([{ element, path: '*' }])} />,
  );
};

const readSeparators = (label: string) => {
  const element = screen.getByRole('list', { name: label })
    .parentElement as HTMLElement;

  return {
    after: hasStylexStyle({ element, style: groupStyles.separatorAfter }),
    before: hasStylexStyle({ element, style: groupStyles.separatorBefore }),
  };
};

afterEach(cleanup);

describe('NavbarGroup', () => {
  it('separates neighbours once in a compact Navbar', () => {
    renderNavbar({
      isCompact: true,
      items: [toGroup('a'), toGroup('b'), HOME],
    });

    expect(readSeparators('a')).toEqual({ after: false, before: false });
    expect(readSeparators('b')).toEqual({ after: true, before: true });
  });

  it('keeps a list without groups to one list of links', () => {
    renderNavbar({
      items: [HOME, { ...HOME, label: 'Orders', to: '/orders' }],
    });

    const list = screen.getByRole('list');

    expect(screen.queryByRole('button')).toBeNull();
    expect([...list.children].map((item) => item.firstElementChild)).toEqual(
      screen.getAllByRole('link'),
    );
  });

  it('draws no separator for an empty group', () => {
    renderNavbar({
      isCompact: true,
      items: [
        { id: 'none', items: [], label: 'None', type: 'group' },
        toGroup('a'),
      ],
    });

    expect(readSeparators('a')).toEqual({ after: false, before: false });
  });

  it('draws no separator where a heading shows', () => {
    renderNavbar({ items: [HOME, toGroup('a'), { ...HOME, label: 'Back' }] });

    expect(readSeparators('a')).toEqual({ after: false, before: false });
  });

  it('shows the links in line, without a heading, in a horizontal Navbar', () => {
    renderNavbar({
      items: [{ ...toGroup('a'), isInitiallyOpen: false } as NavbarItemConfig],
      orientation: 'horizontal',
    });

    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByRole('link', { name: 'a link' })).toBeDefined();
  });
});
