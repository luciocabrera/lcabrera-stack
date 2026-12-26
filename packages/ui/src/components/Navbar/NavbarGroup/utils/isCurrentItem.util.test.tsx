// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { NavbarLinkConfig } from '../../Navbar.types';

import { NavbarItem } from '../../NavbarItem';
import { isCurrentItem } from './isCurrentItem.util';

type Case = Omit<NavbarLinkConfig, 'label' | 'type'> & {
  readonly isCurrent: boolean;
  readonly pathname: string;
};

const CASES: readonly Case[] = [
  { isCurrent: true, pathname: '/orders', to: '/orders' },
  { isCurrent: true, pathname: '/orders/12', to: '/orders' },
  { isCurrent: true, pathname: '/orders/', to: '/orders' },
  { isCurrent: true, pathname: '/orders/12', to: '/orders/' },
  { isCurrent: false, pathname: '/orders-old', to: '/orders' },
  { end: true, isCurrent: false, pathname: '/orders/12', to: '/orders' },
  { isCurrent: false, pathname: '/orders', to: '/' },
  { isCurrent: true, pathname: '/', to: '/' },
  { isCurrent: true, pathname: '/Orders', to: '/orders' },
  {
    caseSensitive: true,
    isCurrent: false,
    pathname: '/Orders',
    to: '/orders',
  },
  { isCurrent: true, pathname: '/orders', to: '/orders?page=2' },
  { isActive: true, isCurrent: true, pathname: '/', to: '/orders' },
  { isActive: false, isCurrent: false, pathname: '/orders', to: '/orders' },
  { isCurrent: false, pathname: '/orders', to: 'https://other.test/orders' },
];

afterEach(cleanup);

describe('isCurrentItem', () => {
  it.each(CASES)(
    'agrees with the rendered link: $to on $pathname is $isCurrent',
    ({ isCurrent, pathname, ...link }) => {
      const item: NavbarLinkConfig = { ...link, label: 'Orders', type: 'link' };

      const element = (
        <ul>
          <NavbarItem
            isCompact={false}
            item={item}
            orientation='vertical'
            size='md'
          />
        </ul>
      );

      render(
        <RouterProvider
          router={createMemoryRouter([{ element, path: '*' }], {
            initialEntries: [pathname],
          })}
        />,
      );

      expect(
        isCurrentItem({
          item,
          origin: globalThis.location.origin,
          pathname,
          routePathname: '/',
        }),
      ).toBe(isCurrent);
      expect(screen.getByRole('link').getAttribute('aria-current')).toBe(
        isCurrent ? 'page' : null,
      );
    },
  );

  it('matches a path the browser encoded', () => {
    expect(
      isCurrentItem({
        item: { label: 'Menu', to: '/café', type: 'link' },
        origin: undefined,
        pathname: '/caf%C3%A9',
        routePathname: '/',
      }),
    ).toBe(true);
  });

  it('never matches a button', () => {
    expect(
      isCurrentItem({
        item: { label: 'Save', type: 'button' },
        origin: undefined,
        pathname: '/',
        routePathname: '/',
      }),
    ).toBe(false);
  });
});
