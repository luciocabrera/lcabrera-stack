import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { useCloseDialogOnUnmount } from '#ui/hooks/useCloseDialogOnUnmount.hook';

import type { DialogSidePanelProps } from './DialogSidePanel.types';

import { useSidePanelLightDismiss } from '../hooks/useSidePanelLightDismiss.hook';
import { sidePanelStyles } from '../SidePanel.stylex';
import { SidePanelNameContext } from '../SidePanelName.context';
import { resolveSidePanelSurfaceStyles } from '../utils';

export const DialogSidePanel = ({
  children,
  isLightDismiss,
  isOpen,
  onClose,
  position,
  resizeHandle,
  shouldShowOverlay,
  size,
  width,
  ...props
}: DialogSidePanelProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const panelStyles = resolveSidePanelSurfaceStyles({
    position,
    shouldShowOverlay,
    size,
    ...(width !== undefined && { width }),
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (shouldShowOverlay) {
        dialog.showModal();
      } else {
        dialog.show();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, shouldShowOverlay]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      if (onClose) {
        onClose();
      }
    };

    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('close', handleClose);
    };
  }, [onClose]);

  useCloseDialogOnUnmount({ dialogRef });
  useSidePanelLightDismiss({
    dialogRef,
    isEnabled: isLightDismiss,
    isModal: shouldShowOverlay,
    isOpen,
  });

  return (
    <dialog
      data-testid='side-panel'
      ref={dialogRef}
      {...props}
      {...(isLightDismiss && { closedby: 'any' })}
      {...panelStyles}
    >
      <SidePanelNameContext
        value={{
          'aria-label': props['aria-label'],
          'aria-labelledby': props['aria-labelledby'],
        }}
      >
        <div {...stylex.props(sidePanelStyles.content)}>{children}</div>
      </SidePanelNameContext>
      {resizeHandle}
    </dialog>
  );
};
