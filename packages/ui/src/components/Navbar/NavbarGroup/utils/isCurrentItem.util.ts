/**
 * Whether a link item is the current page, by the rules the router's `NavLink` applies.
 * It differs for two forms of `to`: a leading `..` drops one path segment, not one route,
 * and a search string with no path resolves to the route, not to the current page.
 * `matchPath` is not used because it reads a `:` or `*` in `to` as a pattern.
 */

import { resolvePath } from 'react-router';

import { resolveLinkMatch } from '#ui/components/NavLink/utils';

import type { NavbarControlConfig } from '../../Navbar.types';

type IsCurrentItemArgs = {
  readonly item: NavbarControlConfig;
  readonly origin: string | undefined;
  readonly pathname: string;
  readonly routePathname: string;
};

const toEncodedPathname = (pathname: string) =>
  new URL(`http://localhost${pathname}`).pathname;

export const isCurrentItem = ({
  item,
  origin,
  pathname,
  routePathname,
}: IsCurrentItemArgs) => {
  if (item.type === 'button') {
    return false;
  }

  const { isActive } = resolveLinkMatch({
    isActive: item.isActive,
    origin,
    prefetch: undefined,
    to: item.to,
  });

  if (isActive !== undefined) {
    return isActive;
  }

  const toComparable = (path: string) =>
    item.caseSensitive
      ? toEncodedPathname(path)
      : toEncodedPathname(path).toLowerCase();
  const current = toComparable(pathname);
  const target = toComparable(resolvePath(item.to, routePathname).pathname);
  const boundary =
    target !== '/' && target.endsWith('/') ? target.length - 1 : target.length;

  return (
    current === target ||
    (!item.end && current.startsWith(target) && current[boundary] === '/')
  );
};
