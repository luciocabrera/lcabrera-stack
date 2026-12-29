import type { KeyboardEvent } from 'react';

import { getNextMenuIndex } from './getNextMenuIndex.util';

export const moveMenuFocus = (event: KeyboardEvent<HTMLElement>) => {
  const { currentTarget, key } = event;
  const items = [
    ...(currentTarget
      .closest('[popover]')
      ?.querySelectorAll<HTMLElement>('a, button') ?? []),
  ];
  const next = getNextMenuIndex({
    count: items.length,
    index: items.indexOf(currentTarget),
    key,
  });

  if (next === undefined) return;

  event.preventDefault();
  items[next]?.focus();
};
