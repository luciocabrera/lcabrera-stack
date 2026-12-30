const SCROLL_BUTTON_ROOM = 24;

type ScrollTabIntoViewArgs = {
  readonly tab: HTMLElement | null | undefined;
  readonly viewport: HTMLElement | null | undefined;
};

export const scrollTabIntoView = ({ tab, viewport }: ScrollTabIntoViewArgs) => {
  if (!tab || !viewport) return false;

  const tabBox = tab.getBoundingClientRect();
  const viewportBox = viewport.getBoundingClientRect();

  if (tabBox.left < viewportBox.left) {
    viewport.scrollLeft += tabBox.left - viewportBox.left;
    return false;
  }

  const missing = tabBox.right + SCROLL_BUTTON_ROOM - viewportBox.right;
  const isAtEnd =
    viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth;

  if (isAtEnd || missing <= 0) return false;

  viewport.scrollLeft += missing;
  return true;
};
