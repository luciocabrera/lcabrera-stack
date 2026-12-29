/** Gives an element the focus and leaves the page where it is scrolled. */
export const focusInPlace = (element: HTMLElement | null) => {
  element?.focus({ preventScroll: true });
};
