// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { useFocusSortLine } from './useFocusSortLine.hook';

const focused = () => globalThis.document.activeElement?.id;

const renderLines = () => {
  const box = document.createElement('div');
  box.innerHTML =
    '<select id="one"></select><select id="two"></select><button data-sort-add id="add"></button>';
  document.body.append(box);

  const { rerender, result } = renderHook(
    ({ count }) => useFocusSortLine({ count, ref: { current: box } }),
    { initialProps: { count: 1 } },
  );

  return { rerender, result };
};

describe('useFocusSortLine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it.each([
    { count: 2, id: 'two', target: 'last' },
    { count: 0, id: 'add', target: 'add' },
  ] as const)(
    'moves the focus to $id once, when the lines have changed',
    ({ count, id, target }) => {
      const { rerender, result } = renderLines();
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');

      result.current(target);
      rerender({ count: 1 });
      expect(focused()).toBe('');

      rerender({ count });
      expect(focused()).toBe(id);
      expect(focus.mock.calls).toStrictEqual([[{ preventScroll: true }]]);

      document.querySelector<HTMLElement>('#one')?.focus();
      rerender({ count: 5 });
      expect(focused()).toBe('one');
    },
  );
});
