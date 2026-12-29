import type { RefObject } from 'react';

export const focusSearchBox = (wrapperRef: RefObject<HTMLElement | null>) => {
  wrapperRef.current
    ?.querySelector<HTMLInputElement>(':scope search input')
    ?.focus();
};
