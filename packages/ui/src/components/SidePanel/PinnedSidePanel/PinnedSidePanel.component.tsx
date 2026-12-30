import * as stylex from '@stylexjs/stylex';
import { createPortal } from 'react-dom';

import { useTranslations } from '#ui/hooks/useTranslations.hook';

import type { PinnedSidePanelProps } from './PinnedSidePanel.types';

import { sidePanelStyles } from '../SidePanel.stylex';
import { SidePanelNameContext } from '../SidePanelName.context';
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
  const translations = useTranslations();
  const panelStyles = resolveSidePanelSurfaceStyles({
    isPinned: true,
    position,
    shouldShowOverlay: false,
    size,
    ...(width !== undefined && { width }),
  });

  const aside = (
    <aside
      aria-label={translations.sidePanel.label}
      data-testid='side-panel'
      {...props}
      {...panelStyles}
    >
      <SidePanelNameContext
        value={{
          'aria-label': props['aria-label'] ?? translations.sidePanel.label,
          'aria-labelledby': props['aria-labelledby'],
        }}
      >
        <div {...stylex.props(sidePanelStyles.content)}>{children}</div>
      </SidePanelNameContext>
      {resizeHandle}
    </aside>
  );

  return portalContainer?.current
    ? createPortal(aside, portalContainer.current)
    : aside;
};
