import { useLocation } from 'react-router';

import { useCurrentOrigin } from '#ui/components/NavLink/hooks/useCurrentOrigin.hook';

import type { NavbarControlConfig } from '../../Navbar.types';

import { isCurrentItem } from '../utils/isCurrentItem.util';

export const useIsGroupCurrent = (items: readonly NavbarControlConfig[]) => {
  const { pathname } = useLocation();
  const origin = useCurrentOrigin();

  return items.some((item) => isCurrentItem({ item, origin, pathname }));
};
