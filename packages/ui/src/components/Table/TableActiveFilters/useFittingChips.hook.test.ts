// @vitest-environment jsdom

import { renderHook } from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { useFittingChips } from './useFittingChips.hook';

const observers: {
  readonly disconnect: ReturnType<typeof vi.fn>;
  readonly measure: () => void;
  readonly observe: ReturnType<typeof vi.fn>;
}[] = [];

type CreateLineArgs = {
  readonly fixed: readonly number[];
  readonly width: number;
};

type RenderFittingArgs = {
  readonly line: HTMLElement | null;
  readonly names?: string;
};

type SetWidthArgs = {
  readonly element: HTMLElement;
  readonly width: number;
};

const setWidth = ({ element, width }: SetWidthArgs) => {
  for (const name of ['clientWidth', 'offsetWidth', 'scrollWidth'])
    Object.defineProperty(element, name, { configurable: true, value: width });

  return element;
};

const createLine = ({ fixed, width }: CreateLineArgs) => {
  const line = document.createElement('div');
  line.innerHTML = `${'<b data-fixed></b>'.repeat(fixed.length)}${'<i data-chip="filter"></i>'.repeat(2)}`;
  line.style.padding = '0px';

  for (const [index, element] of [
    ...line.querySelectorAll<HTMLElement>('*'),
  ].entries())
    setWidth({ element, width: fixed[index] ?? 100 });

  return setWidth({ element: line, width });
};

const renderFitting = ({ line, names = 'first,second' }: RenderFittingArgs) =>
  renderHook(() => useFittingChips({ lineRef: { current: line }, names }));

beforeEach(() => {
  observers.length = 0;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect = vi.fn();
      public observe = vi.fn();

      public constructor(measure: () => void) {
        observers.push({
          disconnect: this.disconnect,
          measure,
          observe: this.observe,
        });
      }
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useFittingChips', () => {
  it.each([
    { fixed: [], shown: 2, width: 216 },
    { fixed: [], shown: 1, width: 215 },
    { fixed: [50], shown: 2, width: 274 },
    { fixed: [50], shown: 1, width: 273 },
    { fixed: [0, 50], shown: 2, width: 274 },
  ])(
    'fits $shown in $width beside boxes of $fixed',
    ({ fixed, shown, width }) => {
      expect(
        renderFitting({ line: createLine({ fixed, width }) }).result.current,
      ).toBe(shown);
    },
  );

  it('hides nothing while the line has no width', () => {
    expect(
      renderFitting({ line: createLine({ fixed: [], width: 0 }) }).result
        .current,
    ).toBe(Number.POSITIVE_INFINITY);
  });

  it('watches the line and its boxes until it goes away', () => {
    const line = createLine({ fixed: [50], width: 300 });
    const { unmount } = renderFitting({ line });
    const watched = observers.at(-1);

    expect(watched?.observe.mock.calls).toStrictEqual([
      [line],
      [line.firstElementChild],
    ]);
    expect(watched?.disconnect).not.toHaveBeenCalled();

    unmount();
    expect(watched?.disconnect).toHaveBeenCalledOnce();
  });

  it('hides nothing where the browser cannot watch a size', () => {
    vi.stubGlobal('ResizeObserver', undefined);

    expect(
      renderFitting({ line: createLine({ fixed: [], width: 100 }) }).result
        .current,
    ).toBe(Number.POSITIVE_INFINITY);
  });

  it('watches nothing without names or without a line', () => {
    renderFitting({ line: createLine({ fixed: [], width: 300 }), names: '' });
    renderFitting({ line: null });

    expect(observers).toStrictEqual([]);
  });
});
