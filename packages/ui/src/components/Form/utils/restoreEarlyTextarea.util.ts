/**
 * Puts the early text of a textarea back together with its cursor.
 * React then finds the text it is about to write already there and leaves the
 * control alone, where writing it would move the cursor to the end.
 */

import type { readEarlyTextarea } from './readEarlyTextarea.util';

type RestoreEarlyTextareaArgs = {
  readonly control: HTMLElement;
  readonly early: NonNullable<ReturnType<typeof readEarlyTextarea>>;
};

export const restoreEarlyTextarea = ({
  control,
  early: { selectionEnd, selectionStart, text },
}: RestoreEarlyTextareaArgs) => {
  if (!(control instanceof HTMLTextAreaElement)) return;

  control.value = text;
  control.setSelectionRange(selectionStart, selectionEnd);
};
