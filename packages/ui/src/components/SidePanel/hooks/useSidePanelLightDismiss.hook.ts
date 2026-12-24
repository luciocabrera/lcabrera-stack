/**
 * The light-dismiss fallback for a browser without `closedby`: a press and a
 * release that both land outside the open dialog close it through `close()`,
 * the same `close` event Escape ends in. Where `closedby` exists the browser
 * does this itself, so nothing is attached (ADR-170).
 */
import type { RefObject } from 'react';

import { useEffect } from 'react';

import { isPointOutsideRect } from '../utils/isPointOutsideRect.util';

type UseSidePanelLightDismissArgs = {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
  readonly isEnabled: boolean;
  readonly isOpen: boolean;
};

export const useSidePanelLightDismiss = ({
  dialogRef,
  isEnabled,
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
        dialog.close();
      }
    };

    const controller = new AbortController();
    const listenerOptions = { capture: true, signal: controller.signal };
    dialog.ownerDocument.addEventListener(
      'pointerdown',
      handlePointerDown,
      listenerOptions,
    );
    dialog.ownerDocument.addEventListener(
      'pointerup',
      handlePointerUp,
      listenerOptions,
    );

    return () => {
      controller.abort();
    };
  }, [dialogRef, isEnabled, isOpen]);
};
