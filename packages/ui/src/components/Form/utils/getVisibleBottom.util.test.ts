// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { getVisibleBottom } from './getVisibleBottom.util';

type Bottoms = ReadonlyMap<Element, number>;

const build = () => {
  const outside = document.createElement('div');
  const boundary = document.createElement('form');
  const region = document.createElement('div');
  const wrapper = document.createElement('div');
  const control = document.createElement('textarea');

  wrapper.append(control);
  region.append(wrapper);
  boundary.append(region);
  outside.append(boundary);
  document.body.append(outside);

  return { boundary, control, outside, region, wrapper };
};

const stubBottoms = (bottoms: Bottoms) => {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      return DOMRect.fromRect({ height: 0, y: bottoms.get(this) ?? 0 });
    },
  );
};

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

describe('getVisibleBottom', () => {
  it('is the element’s own bottom when no ancestor clips it', () => {
    const { boundary, control, outside, region, wrapper } = build();
    outside.style.overflowY = 'auto';
    stubBottoms(
      new Map<Element, number>([
        [control, 900],
        [outside, 100],
        [region, 200],
        [wrapper, 300],
      ]),
    );

    expect(getVisibleBottom({ boundary, element: control })).toBe(900);
  });

  it('stops at the nearest clipping ancestor’s bottom inside the boundary', () => {
    const { boundary, control, region, wrapper } = build();
    region.style.overflowY = 'auto';
    wrapper.style.overflowY = 'clip';
    stubBottoms(
      new Map<Element, number>([
        [control, 900],
        [region, 520],
        [wrapper, 700],
      ]),
    );

    expect(getVisibleBottom({ boundary, element: control })).toBe(520);
  });

  it('keeps the element’s bottom when it ends above a clipping ancestor’s', () => {
    const { boundary, control, region } = build();
    region.style.overflowY = 'hidden';
    stubBottoms(
      new Map<Element, number>([
        [control, 400],
        [region, 520],
      ]),
    );

    expect(getVisibleBottom({ boundary, element: control })).toBe(400);
  });

  it('ignores the boundary’s own overflow', () => {
    const { boundary, control } = build();
    boundary.style.overflowY = 'auto';
    stubBottoms(
      new Map<Element, number>([
        [boundary, 100],
        [control, 900],
      ]),
    );

    expect(getVisibleBottom({ boundary, element: control })).toBe(900);
  });

  it('walks to the root when the boundary is not an ancestor', () => {
    const { control, region } = build();
    region.style.overflowY = 'scroll';
    stubBottoms(
      new Map<Element, number>([
        [control, 900],
        [region, 610],
      ]),
    );

    expect(
      getVisibleBottom({
        boundary: document.createElement('form'),
        element: control,
      }),
    ).toBe(610);
  });
});
