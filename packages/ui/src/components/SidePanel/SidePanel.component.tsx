import type { SidePanelProps } from './SidePanel.types';

import { DialogSidePanel } from './DialogSidePanel/DialogSidePanel.component';
import { PinnedSidePanel } from './PinnedSidePanel/PinnedSidePanel.component';
import { SidePanelResizeHandle } from './SidePanelResizeHandle';

export const SidePanel = ({
  children,
  isLightDismiss = false,
  isOpen,
  isPinned,
  isResizable = false,
  onClose,
  onWidthChange,
  onWidthCommit,
  onWidthReset,
  portalContainer,
  position = 'right',
  resizeLabel,
  shouldShowOverlay = true,
  size = 'md',
  width,
  ...props
}: SidePanelProps) => {
  const surfaceProps = {
    position,
    resizeHandle:
      isResizable && onWidthChange ? (
        <SidePanelResizeHandle
          label={resizeLabel}
          onWidthChange={onWidthChange}
          onWidthCommit={onWidthCommit}
          onWidthReset={onWidthReset}
          position={position}
          width={width}
        />
      ) : undefined,
    size,
    ...(width !== undefined && { width }),
    ...props,
  };

  if (isPinned) {
    return (
      <PinnedSidePanel portalContainer={portalContainer} {...surfaceProps}>
        {children}
      </PinnedSidePanel>
    );
  }

  return (
    <DialogSidePanel
      isLightDismiss={isLightDismiss}
      isOpen={isOpen}
      onClose={onClose}
      shouldShowOverlay={shouldShowOverlay}
      {...surfaceProps}
    >
      {children}
    </DialogSidePanel>
  );
};
