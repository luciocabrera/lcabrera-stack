// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vite-plus/test';

import { focusChipAt } from './focusChipAt.service';

const createLine = (chips: string) => {
  const line = document.createElement('div');
  line.innerHTML = chips;
  document.body.append(line);

  return line;
};

const CHIPS =
  '<button id="a" data-chip></button><button id="b" data-chip></button><button id="c" data-chip></button>';

afterEach(() => {
  document.body.replaceChildren();
});

describe('focusChipAt', () => {
  it.each([
    { focused: 'a', place: 0 },
    { focused: 'b', place: 1 },
    { focused: 'c', place: 3 },
  ])('focuses $focused for place $place', ({ focused, place }) => {
    const line = createLine(`${CHIPS}<button id="d" data-chip inert></button>`);

    expect(focusChipAt({ line, place })).toBe(true);
    expect(line.querySelector(':focus')?.id).toBe(focused);
  });

  it('says so when nothing took the focus', () => {
    expect(focusChipAt({ line: null, place: 0 })).toBe(false);
    expect(focusChipAt({ line: createLine(''), place: 0 })).toBe(false);
    expect(
      focusChipAt({
        line: createLine('<button data-chip disabled></button>'),
        place: 0,
      }),
    ).toBe(false);
  });
});
