import type { SidePanelSize } from '#ui/components/SidePanel';
import type { GlobalNavigationSizePreference } from '#ui/types/globalSettings.types';

import {
  ICON_SIZE_LG,
  ICON_SIZE_MD,
  ICON_SIZE_SM,
} from '#ui/design-system/constants';

type NavDensityConfig = {
  readonly collapsedSize: SidePanelSize;
  readonly controlButtonSize: 'md' | 'mini' | 'sm';
  readonly expandedSize: SidePanelSize;
  readonly navIconSize: number;
};

export const NAV_DENSITY: Record<
  GlobalNavigationSizePreference,
  NavDensityConfig
> = {
  compact: {
    collapsedSize: 'xxs',
    controlButtonSize: 'mini',
    expandedSize: 'xs',
    navIconSize: ICON_SIZE_SM,
  },
  large: {
    collapsedSize: 'rail',
    controlButtonSize: 'md',
    expandedSize: 'lg',
    navIconSize: ICON_SIZE_LG,
  },
  medium: {
    collapsedSize: 'rail',
    controlButtonSize: 'sm',
    expandedSize: 'md',
    navIconSize: ICON_SIZE_LG,
  },
  small: {
    collapsedSize: 'rail',
    controlButtonSize: 'mini',
    expandedSize: 'sm',
    navIconSize: ICON_SIZE_MD,
  },
} as const;
