export const isFocusInOtherDialog = (element: Element | null) =>
  globalThis.document.activeElement
    ?.closest('dialog[open]')
    ?.contains(element) === false;
