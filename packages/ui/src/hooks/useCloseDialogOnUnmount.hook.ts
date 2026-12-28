/**
 * Closes an open dialog just before it leaves the page. The browser gives the
 * focus back to the control that opened a dialog only on `close()`, never when
 * the element is removed. The `close` event that follows is kept from every
 * other listener, since nobody asked the dialog to close.
 */
import type { RefObject } from 'react';

import { useLayoutEffect } from 'react';

type UseCloseDialogOnUnmountArgs = {
  readonly dialogRef: RefObject<HTMLDialogElement | null>;
};

const ignoreEvent = (event: Event) => {
  event.stopImmediatePropagation();
};

export const useCloseDialogOnUnmount = ({
  dialogRef,
}: UseCloseDialogOnUnmountArgs) => {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;

    return () => {
      if (!dialog?.open) return;

      dialog.addEventListener('close', ignoreEvent, {
        capture: true,
        once: true,
      });
      dialog.close();
    };
  }, [dialogRef]);
};
