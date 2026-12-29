import { describe, expect, it } from 'vite-plus/test';

import { dragImage } from './dragImage.util';

const FRAME = { centerX: 100, centerY: 100, height: 200, width: 200 };
const BASE = {
  aspectRatio: 1,
  frame: FRAME,
  imageSize: { height: 400, width: 400 },
  minSize: 0.25,
  position: { size: 0.5, x: 0.5, y: 0.5 },
};

describe('dragImage', () => {
  it('moves the image with one finger, by what the finger covers of the frame', () => {
    const part = dragImage({
      ...BASE,
      from: [{ x: 100, y: 100 }],
      to: [{ x: 120, y: 60 }],
    });

    // A tenth and a fifth of a frame that shows half of the image.
    expect(part.x).toBeCloseTo(0.45);
    expect(part.y).toBeCloseTo(0.6);
    expect(part.size).toBe(0.5);
  });

  it('stops at the edge of the image', () => {
    const part = dragImage({
      ...BASE,
      from: [{ x: 0, y: 0 }],
      to: [{ x: 900, y: -900 }],
    });

    expect(part).toMatchObject({ x: 0.25, y: 0.75 });
  });

  it('zooms around the spot between two fingers', () => {
    const part = dragImage({
      ...BASE,
      from: [
        { x: 140, y: 100 },
        { x: 160, y: 100 },
      ],
      to: [
        { x: 130, y: 100 },
        { x: 170, y: 100 },
      ],
    });

    expect(part.size).toBe(0.25);
    // The spot a quarter of a frame to the right of the middle stays there.
    expect(part.x + 0.25 * part.width).toBeCloseTo(0.5 + 0.25 * 0.5);
  });

  it('zooms around a spot that is off the middle both ways', () => {
    const part = dragImage({
      ...BASE,
      from: [
        { x: 120, y: 120 },
        { x: 120, y: 160 },
      ],
      to: [
        { x: 100, y: 75 },
        { x: 100, y: 125 },
      ],
    });

    expect(part.size).toBeCloseTo(0.4);
    // The spot was a tenth and a fifth of a frame from the middle.
    expect(part.x).toBeCloseTo(0.55);
    expect(part.y).toBeCloseTo(0.6);
  });

  it('keeps the size when two fingers are in one spot', () => {
    const point = { x: 100, y: 100 };
    const part = dragImage({
      ...BASE,
      from: [point, point],
      to: [point, { x: 120, y: 100 }],
    });

    expect(part.size).toBe(0.5);
  });

  it('keeps the size when two fingers come together in one spot', () => {
    const point = { x: 100, y: 100 };
    const part = dragImage({
      ...BASE,
      from: [point, { x: 120, y: 100 }],
      to: [point, point],
    });

    expect(part.size).toBe(0.5);
  });

  it.each([
    { from: [], name: 'before', to: [{ x: 120, y: 100 }] },
    { from: [{ x: 120, y: 100 }], name: 'after', to: [] },
  ])('stays where it is without a finger $name the move', ({ from, to }) => {
    expect(dragImage({ ...BASE, from, to })).toMatchObject(BASE.position);
  });
});
