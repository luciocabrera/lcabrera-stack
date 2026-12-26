import type { NavbarItemConfig } from '../Navbar.types';

export const isShownItem = (item: NavbarItemConfig) =>
  item.type !== 'group' || item.items.length > 0;
