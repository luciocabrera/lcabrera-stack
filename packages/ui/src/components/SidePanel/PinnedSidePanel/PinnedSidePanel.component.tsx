import * as stylex from '@stylexjs/stylex';
import { createPortal } from 'react-dom';

import { useLabels } from '#ui/hooks/useLabels.hook';

import type { PinnedSidePanelProps } from './PinnedSidePanel.types';

import { sidePanelStyles } from '../SidePanel.stylex';
import { resolveSidePanelSurfaceStyles } from '../utils';

export const PinnedSidePanel = ({
  children,
  portalContainer,
  position,
  resizeHandle,
  size,
  width,
  ...props
}: PinnedSidePanelProps) => {
  const labels = useLabels();
  const panelStyles = resolveSidePanelSurfaceStyles({
    isOpen: true,
    isPinned: true,
    position,
    shouldShowOverlay: false,
    size,
    ...(width !== undefined && { width }),
  });

  const aside = (
    <aside
      aria-label={labels.sidePanel.label}
      data-testid='side-panel'
      {...props}
      {...panelStyles}
    >
      <div {...stylex.props(sidePanelStyles.content)}>{children}</div>
      {resizeHandle}
    </aside>
  );

  return portalContainer?.current
    ? createPortal(aside, portalContainer.current)
    : aside;
};
