// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { NavbarLinkConfig } from '../../Navbar.types';

import { NavbarItem } from '../../NavbarItem';
import { useIsGroupCurrent } from './useIsGroupCurrent.hook';

type ProbeProps = {
  readonly item: NavbarLinkConfig;
};

const Probe = ({ item }: ProbeProps) => {
  const isCurrent = useIsGroupCurrent([item]);

  return (
    <ul data-current={isCurrent}>
      <NavbarItem
        isCompact={false}
        item={item}
        orientation='vertical'
        size='md'
      />
    </ul>
  );
};

afterEach(cleanup);

describe('useIsGroupCurrent', () => {
  it.each([
    { isCurrent: true, pathname: '/admin/orders', to: 'orders' },
    { isCurrent: false, pathname: '/admin/users', to: 'orders' },
    { isCurrent: false, pathname: '/admin/orders', to: '/orders' },
    {
      isCurrent: false,
      pathname: '/admin/orders',
      relative: 'path',
      to: '../orders',
    },
    {
      isCurrent: true,
      pathname: '/admin/orders',
      relative: 'path',
      to: 'orders',
    },
  ] as const)(
    'agrees with the link in a route at /admin: $to on $pathname is $isCurrent',
    ({ isCurrent, pathname, ...link }) => {
      render(
        <RouterProvider
          router={createMemoryRouter(
            [
              {
                children: [{ element: null, path: '*' }],
                element: (
                  <Probe item={{ ...link, label: 'Orders', type: 'link' }} />
                ),
                path: '/admin',
              },
            ],
            { initialEntries: [pathname] },
          )}
        />,
      );

      expect(screen.getByRole('list').dataset.current).toBe(String(isCurrent));
      expect(screen.getByRole('link').getAttribute('aria-current')).toBe(
        isCurrent ? 'page' : null,
      );
    },
  );
});
