import type {
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

import type { NavbarGroupConfig, NavbarItemConfig } from '../Navbar.types';

export type NavbarGroupProps = {
  readonly followedBy: NavbarItemConfig['type'] | undefined;
  readonly group: NavbarGroupConfig;
  readonly isCompact: boolean;
  readonly isFirst: boolean;
  readonly orientation: DesignSystemOrientation;
  readonly size: DesignSystemSize;
};
