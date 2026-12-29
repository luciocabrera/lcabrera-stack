export const focusInPlace = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
};
