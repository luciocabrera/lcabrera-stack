// @vitest-environment jsdom
/** jsdom lays nothing out, so each element is given its edges. What a browser makes of it is asserted by `e2e/table-pinned-focus.spec.ts` in the showcase. */

import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { keepFocusClearOfPinned } from './keepFocusClearOfPinned.service';

type OpenArgs = {
  readonly headerWidth?: number;
  readonly pinned?: readonly ('left' | 'right')[];
};

type PlaceArgs = {
  readonly element: HTMLElement;
  readonly left: number;
  readonly right: number;
};

const place = ({ element, left, right }: PlaceArgs) => {
  element.getBoundingClientRect = () =>
    DOMRect.fromRect({ width: right - left, x: left });
};

const open = ({
  headerWidth = 100,
  pinned = ['left', 'right'],
}: OpenArgs = {}) => {
  const sideOf = (side: 'left' | 'right') =>
    pinned.includes(side) ? side : undefined;

  render(
    <div data-testid='box'>
      <table onFocus={keepFocusClearOfPinned}>
        <caption>
          <button type='button'>Above</button>
        </caption>
        <thead>
          <tr>
            <th data-pin-side={sideOf('left')}>Item</th>
            <th>Note</th>
            <th data-pin-side={sideOf('right')}>Price</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-pin-side='left'>
              <button type='button'>In a pinned cell</button>
            </td>
            <td>
              <button type='button'>Under the left</button>
              <button type='button'>Under the right</button>
              <button type='button'>In view</button>
              <div popover='auto'>
                <button type='button'>In a menu</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>,
  );
  const box = screen.getByTestId('box');
  const edges = {
    Above: [0, 30],
    'In a menu': [0, 30],
    'In a pinned cell': [10, 40],
    'In view': [200, 240],
    'Under the left': [60, 90],
    'Under the right': [390, 420],
  };

  Object.defineProperties(box, {
    clientLeft: { value: 5 },
    clientWidth: { value: 500 },
  });
  place({ element: box, left: -5, right: 505 });
  box.scrollLeft = 300;

  for (const [name, [left = 0, right = 0]] of Object.entries(edges)) {
    const element = screen.getByText(name);

    element.style.outlineStyle = 'none';
    place({ element, left, right });
  }

  for (const [name, left, right] of [
    ['Item', 0, 100],
    ['Price', 400, 500],
  ] as const) {
    const header = screen.getByText(name);

    Object.defineProperty(header, 'offsetWidth', { value: headerWidth });
    place({ element: header, left, right });
  }

  return box;
};

const focus = async (name: string) => {
  await act(async () => {
    screen.getByText(name).focus();
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('keepFocusClearOfPinned', () => {
  it.each([
    { name: 'Under the left', scrolled: 260 },
    { name: 'Under the right', scrolled: 320 },
    { name: 'In view', scrolled: 300 },
    { name: 'In a pinned cell', scrolled: 300 },
    { name: 'In a menu', scrolled: 300 },
    { name: 'Above', scrolled: 300 },
  ])('scrolls to $scrolled for "$name"', async ({ name, scrolled }) => {
    const box = open();

    await focus(name);

    expect(box.scrollLeft).toBe(scrolled);
  });

  it.each([
    { args: { pinned: [] }, name: 'nothing is pinned' },
    { args: { headerWidth: 0 }, name: 'the rows show as cards' },
  ])('leaves the box alone when $name', async ({ args }) => {
    const box = open(args);
    place({ element: screen.getByText('Under the left'), left: -20, right: 9 });

    await focus('Under the left');

    expect(box.scrollLeft).toBe(300);
  });

  it.each([
    { name: 'Under the left', offset: '2px', scrolled: 256 },
    { name: 'Under the right', offset: '2px', scrolled: 324 },
    { name: 'Under the left', offset: '-2px', scrolled: 260 },
    { name: 'Under the left', offset: '-5px', scrolled: 260 },
  ])(
    'scrolls to $scrolled for "$name" with a focus ring $offset away',
    async ({ name, offset, scrolled }) => {
      const box = open();
      Object.assign(screen.getByText(name).style, {
        outlineOffset: offset,
        outlineStyle: 'solid',
        outlineWidth: '2px',
      });

      await focus(name);

      expect(box.scrollLeft).toBe(scrolled);
    },
  );

  it('scrolls to the edge of the box on a side where nothing is pinned', async () => {
    const box = open({ pinned: ['right'] });
    place({ element: screen.getByText('Under the left'), left: -20, right: 9 });

    await focus('Under the left');

    expect(box.scrollLeft).toBe(280);
  });

  it('leaves the box alone while the control is pressed', async () => {
    const box = open();
    vi.spyOn(screen.getByText('Under the left'), 'matches').mockImplementation(
      (selector) => selector === ':active' || selector === ':focus-visible',
    );

    await focus('Under the left');

    expect(box.scrollLeft).toBe(300);
  });

  it('leaves the box alone when the focus did not come from the keyboard', async () => {
    const box = open();
    vi.spyOn(screen.getByText('Under the left'), 'matches').mockReturnValue(
      false,
    );

    await focus('Under the left');

    expect(box.scrollLeft).toBe(300);
  });
});
