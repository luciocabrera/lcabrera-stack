/**
 * Whether an element has a box. Reading the boxes also brings a container query
 * up to date: WebKit's `focus()` does not, and refuses a button that has just
 * come back.
 */
export const isRendered = (element: Element) =>
  element.getClientRects()[0] !== undefined;
