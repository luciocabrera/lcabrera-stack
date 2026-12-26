const OPERABLE =
  'a[href], button, input, select, textarea, [contenteditable]:not([contenteditable="false"])';

export const isOperableElement = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.tabIndex >= 0 || target.matches(OPERABLE));
