import type { RefObject } from 'react';

export const focusSearchBox = (
  wrapperRef: RefObject<HTMLElement | null> | undefined,
) => {
  wrapperRef?.current
    ?.querySelector<HTMLInputElement>(':scope search input')
    ?.focus();
};
