import type {
  DesignSystemOrientation,
  DesignSystemSize,
} from '#ui/types/design-system.types';

import type { NavbarControlConfig } from '../Navbar.types';

export type NavbarItemProps = {
  readonly isCompact: boolean;
  readonly item: NavbarControlConfig;
  readonly orientation: DesignSystemOrientation;
  readonly size: DesignSystemSize;
};
