import { describe, expect, it } from 'vite-plus/test';

import type { AgendaTarget } from '#ui/components/Agenda/Agenda.types';

import { resolveAgendaFocusMove } from './resolveAgendaFocusMove.util';

const TARGETS: readonly AgendaTarget[] = [
  { columnIndex: 0, end: 15, key: 'a0', order: 0, start: 0 },
  { columnIndex: 0, end: 30, key: 'a1', order: 1, start: 15 },
  { columnIndex: 1, end: 15, key: 'b0', order: 0, start: 0 },
  { columnIndex: 1, end: 30, key: 'b1', order: 1, start: 15 },
];

describe('resolveAgendaFocusMove', () => {
  it.each([
    { from: 0, key: 'ArrowDown', modifier: false, to: 'a1' },
    { from: 1, key: 'ArrowRight', modifier: false, to: 'b1' },
    { from: 3, key: 'Home', modifier: false, to: 'a1' },
    { from: 1, key: 'Home', modifier: false, to: undefined },
    { from: 1, key: 'End', modifier: false, to: 'b1' },
    { from: 1, key: 'PageUp', modifier: true, to: 'a0' },
    { from: 3, key: 'Home', modifier: true, to: 'a0' },
    { from: 0, key: 'End', modifier: true, to: 'b1' },
    { from: 0, key: 'ArrowUp', modifier: false, to: undefined },
    { from: 2, key: 'ArrowRight', modifier: false, to: undefined },
    { from: 0, key: 'Tab', modifier: false, to: undefined },
  ])('$key from target $from moves to $to', ({ from, key, modifier, to }) => {
    const current = TARGETS[from] ?? TARGETS[0];

    expect(
      current &&
        resolveAgendaFocusMove({
          current,
          isRangeModifier: modifier,
          key,
          targets: TARGETS,
        }),
    ).toBe(TARGETS.find((entry) => entry.key === to));
  });
});
