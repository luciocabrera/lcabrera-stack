export const readControlValue = (control: HTMLElement) =>
  control instanceof HTMLInputElement || control instanceof HTMLSelectElement
    ? control.value
    : undefined;
