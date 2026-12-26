/**
 * Reads the early text and the cursor of a served textarea while its field first renders.
 * React writes the served text back into a textarea that was served with one as
 * soon as it hydrates it, so by the layout effect the reader's text is gone.
 */

import { getEarlyText } from './getEarlyText.util';

type ReadEarlyTextareaArgs = {
  readonly fieldId: string;
  readonly servedText: string;
};

export const readEarlyTextarea = ({
  fieldId,
  servedText,
}: ReadEarlyTextareaArgs) => {
  if (typeof document === 'undefined') return;

  const control = document.getElementById(fieldId);

  if (!(control instanceof HTMLTextAreaElement)) return;

  const text = getEarlyText({ control, servedText });

  if (text === undefined) return;

  const { selectionEnd, selectionStart } = control;

  return { selectionEnd, selectionStart, text };
};
