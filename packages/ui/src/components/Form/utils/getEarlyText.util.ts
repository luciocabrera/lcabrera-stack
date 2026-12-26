/**
 * The text a control holds when it is not the text it was served with.
 * The served text is read back through a copy of the control, because the browser
 * normalizes a value it is given: line breaks in a textarea, seconds in a date.
 */

type GetEarlyTextArgs = {
  readonly control: HTMLElement;
  readonly servedText: string;
};

export const getEarlyText = ({ control, servedText }: GetEarlyTextArgs) => {
  if (
    !(control instanceof HTMLInputElement) &&
    !(control instanceof HTMLTextAreaElement)
  ) {
    return;
  }

  const served = control.cloneNode() as typeof control;
  served.value = servedText;

  return control.value === served.value ? undefined : control.value;
};
