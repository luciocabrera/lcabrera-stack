import { resolvePath } from 'react-router';

import { resolveLinkMatch } from '#ui/components/NavLink/utils';

import type { NavbarControlConfig } from '../../Navbar.types';

type IsCurrentItemArgs = {
  readonly item: NavbarControlConfig;
  readonly origin: string | undefined;
  readonly pathname: string;
};

const toEncodedPathname = (pathname: string) =>
  new URL(`http://localhost${pathname}`).pathname;

export const isCurrentItem = ({
  item,
  origin,
  pathname,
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
  const target = toComparable(resolvePath(item.to, '/').pathname);
  const boundary =
    target !== '/' && target.endsWith('/') ? target.length - 1 : target.length;

  return (
    current === target ||
    (!item.end && current.startsWith(target) && current[boundary] === '/')
  );
};
