import type { NavbarLinkConfig } from '../../Navbar.types';

type NavbarOwnKey = 'icon' | 'label' | 'size' | 'type' | 'variant';

const NAVBAR_OWN_KEYS: ReadonlySet<string> = new Set<NavbarOwnKey>([
  'icon',
  'label',
  'size',
  'type',
  'variant',
]);

export const toNavLinkProps = (item: NavbarLinkConfig) =>
  Object.fromEntries(
    Object.entries(item).filter(([key]) => !NAVBAR_OWN_KEYS.has(key)),
  ) as Omit<NavbarLinkConfig, NavbarOwnKey>;
