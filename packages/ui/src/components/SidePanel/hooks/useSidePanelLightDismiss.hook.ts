/**
 * The light-dismiss fallback for a browser without `closedby`: a press and a
 * release that both land outside the open dialog, or an Escape nothing prevented
 * on a dialog shown without a backdrop, fire a cancelable `cancel` and then
 * `close()` unless it was prevented, the order `closedby="any"` follows. Where
 * `closedby` exists the browser does this itself, so nothing is attached
 * (ADR-170).
 */
import type { RefObject } from 'react';

import { useEffect } from 'react';

import { isPointOutsideRect } from '../utils/isPointOutsideRect.util';

type UseSidePanelLightDismissArgs = {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly isEnabled: boolean;
  readonly isModal: boolean;
  readonly isOpen: boolean;
};

const requestDialogClose = (dialog: HTMLDialogElement) => {
  const isNotCancelled = dialog.dispatchEvent(
    new Event('cancel', { cancelable: true }),
  );

  if (isNotCancelled) {
    dialog.close();
  }
};

export const useSidePanelLightDismiss = ({
  dialogRef,
  isEnabled,
  isModal,
  isOpen,
}: UseSidePanelLightDismissArgs) => {
  useEffect(() => {
    const dialog = dialogRef.current;
    const hasNativeLightDismiss = 'closedBy' in HTMLDialogElement.prototype;
    if (!dialog || !isEnabled || !isOpen || hasNativeLightDismiss) return;

    const isOutsideDialog = (event: PointerEvent) => {
      if (event.target !== dialog) {
        return !(event.target instanceof Node && dialog.contains(event.target));
      }

      return isPointOutsideRect({
        clientX: event.clientX,
        clientY: event.clientY,
        rect: dialog.getBoundingClientRect(),
      });
    };

    const press = { isOutside: false };
    const handlePointerDown = (event: PointerEvent) => {
      press.isOutside = isOutsideDialog(event);
    };
    const handlePointerUp = (event: PointerEvent) => {
      const shouldClose =
        press.isOutside && dialog.open && isOutsideDialog(event);
      press.isOutside = false;

      if (shouldClose) {
        requestDialogClose(dialog);
      }
    };
    const pendingEscape: { timer?: ReturnType<typeof setTimeout> } = {};
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;

      clearTimeout(pendingEscape.timer);
      pendingEscape.timer = setTimeout(() => {
        if (!event.defaultPrevented && dialog.open) {
          requestDialogClose(dialog);
        }
      });
    };

    const controller = new AbortController();
    const { ownerDocument } = dialog;
    const captureOptions = { capture: true, signal: controller.signal };
    ownerDocument.addEventListener(
      'pointerdown',
      handlePointerDown,
      captureOptions,
    );
    ownerDocument.addEventListener(
      'pointerup',
      handlePointerUp,
      captureOptions,
    );

    if (!isModal) {
      ownerDocument.addEventListener('keydown', handleKeyDown, captureOptions);
    }

    return () => {
      controller.abort();
      clearTimeout(pendingEscape.timer);
    };
  }, [dialogRef, isEnabled, isModal, isOpen]);
};
