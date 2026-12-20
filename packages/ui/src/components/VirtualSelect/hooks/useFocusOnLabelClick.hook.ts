import type { RefObject } from 'react';

import { useEffect } from 'react';

type UseFocusOnLabelClickArgs = {
  readonly labelId: string | undefined;
  readonly triggerRef: RefObject<
    HTMLButtonElement | HTMLDivElement | undefined
  >;
};

export const useFocusOnLabelClick = ({
  labelId,
  triggerRef,
}: UseFocusOnLabelClickArgs) => {
  useEffect(() => {
    if (labelId === undefined) return;

    const label = document.getElementById(labelId);

    const handleClick = (event: Event) => {
      event.preventDefault();
      triggerRef.current?.focus();
    };

    label?.addEventListener('click', handleClick);

    return () => {
      label?.removeEventListener('click', handleClick);
    };
  }, [labelId, triggerRef]);
};
