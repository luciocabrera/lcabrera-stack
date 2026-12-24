import * as stylex from '@stylexjs/stylex';

import { surfaceStyles } from '#ui/design-system/tokens/surfaces.stylex';

import type { SidePanelPosition, SidePanelSize } from '../SidePanel.types';

import { sidePanelStyles } from '../SidePanel.stylex';

type ResolveSidePanelSurfaceStylesArgs = {
  readonly isPinned?: boolean;
  readonly position: SidePanelPosition;
  readonly shouldShowOverlay: boolean;
  readonly size: SidePanelSize;
  readonly width?: number;
};

export const resolveSidePanelSurfaceStyles = ({
  isPinned = false,
  position,
  shouldShowOverlay,
  size,
  width,
}: ResolveSidePanelSurfaceStylesArgs) =>
  stylex.props(
    surfaceStyles.glassPanel,
    sidePanelStyles.base,
    sidePanelStyles.size[size],
    width !== undefined && sidePanelStyles.width.resized(width),
    sidePanelStyles.position[position],
    shouldShowOverlay
      ? sidePanelStyles.withBackdrop
      : sidePanelStyles.withoutBackdrop,
    isPinned ? sidePanelStyles.pinned : sidePanelStyles.viewportCap,
  );
