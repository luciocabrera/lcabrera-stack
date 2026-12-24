import { describe, expect, it } from 'vite-plus/test';

import { isPointOutsideRect } from './isPointOutsideRect.util';

const rect = { bottom: 300, left: 100, right: 400, top: 50 };

describe('isPointOutsideRect', () => {
  it('keeps a point inside the rectangle, its edges included', () => {
    expect(
      [
        { clientX: 250, clientY: 150 },
        { clientX: 100, clientY: 50 },
        { clientX: 400, clientY: 300 },
      ].map((point) => isPointOutsideRect({ ...point, rect })),
    ).toStrictEqual([false, false, false]);
  });

  it('reports a point past each edge as outside', () => {
    expect(
      [
        { clientX: 99, clientY: 150 },
        { clientX: 401, clientY: 150 },
        { clientX: 250, clientY: 49 },
        { clientX: 250, clientY: 301 },
      ].map((point) => isPointOutsideRect({ ...point, rect })),
    ).toStrictEqual([true, true, true, true]);
  });
});
