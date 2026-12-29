import type { RefObject } from 'react';

export const focusSearchOrTable = (
  wrapperRef: RefObject<HTMLElement | null>,
) => {
  const wrapper = wrapperRef.current;
  const searchBox = wrapper?.querySelector<HTMLElement>(':scope search input');

  if (searchBox) {
    searchBox.focus();

    return;
  }

  const table = wrapper?.querySelector<HTMLElement>(':scope table');

  if (table?.hasAttribute('tabindex') === false) table.tabIndex = -1;

  table?.focus();
};
