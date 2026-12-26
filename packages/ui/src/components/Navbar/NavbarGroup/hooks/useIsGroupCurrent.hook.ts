import { useLocation, useResolvedPath } from 'react-router';

import { useCurrentOrigin } from '#ui/components/NavLink/hooks/useCurrentOrigin.hook';

import type { NavbarControlConfig } from '../../Navbar.types';

import { isCurrentItem } from '../utils/isCurrentItem.util';

const CURRENT_ROUTE = '.' satisfies '.';

export const useIsGroupCurrent = (items: readonly NavbarControlConfig[]) => {
  const { pathname } = useLocation();
  const { pathname: routePathname } = useResolvedPath(CURRENT_ROUTE);
  const origin = useCurrentOrigin();

  return items.some((item) =>
    isCurrentItem({ item, origin, pathname, routePathname }),
  );
};
