import { describe, expect, it } from 'vite-plus/test';

import { getVisiblePart } from './getVisiblePart.util';

const CENTERED = { size: 1, x: 0.5, y: 0.5 };
const PORTRAIT = { height: 400, width: 300 };
const LANDSCAPE = { height: 300, width: 400 };

describe('getVisiblePart', () => {
  it.each([
    { aspectRatio: 1, height: 0.75, imageSize: PORTRAIT, width: 1 },
    { aspectRatio: 1, height: 1, imageSize: LANDSCAPE, width: 0.75 },
    { aspectRatio: 0.75, height: 1, imageSize: PORTRAIT, width: 1 },
    { aspectRatio: 1.5, height: 0.5, imageSize: PORTRAIT, width: 1 },
  ])(
    'shows the largest part of a $imageSize.width by $imageSize.height image that fits a frame of $aspectRatio',
    ({ aspectRatio, height, imageSize, width }) => {
      const part = getVisiblePart({
        aspectRatio,
        imageSize,
        position: CENTERED,
      });

      expect(part.width).toBeCloseTo(width);
      expect(part.height).toBeCloseTo(height);
      // The part has the frame's proportions, in pixels of the image.
      expect(
        (part.width * imageSize.width) / (part.height * imageSize.height),
      ).toBeCloseTo(aspectRatio);
    },
  );

  it('moves a part that sticks out back inside the image', () => {
    const position = { size: 0.5, x: 0, y: 2 };
    const part = getVisiblePart({
      aspectRatio: 1,
      imageSize: PORTRAIT,
      position,
    });

    expect(part).toMatchObject({ size: 0.5, x: 0.25, y: 0.8125 });
  });

  it.each([
    { expected: 0.4, minSize: 0.4, size: 0.1 },
    { expected: 1, minSize: 0.4, size: 3 },
    { expected: 1, minSize: 2, size: 0.5 },
  ])(
    'keeps a size of $size between $minSize and 1',
    ({ expected, minSize, size }) => {
      const part = getVisiblePart({
        aspectRatio: 1,
        imageSize: PORTRAIT,
        minSize,
        position: { ...CENTERED, size },
      });

      expect(part.size).toBe(expected);
    },
  );

  it('stays finite for a size of zero', () => {
    const part = getVisiblePart({
      aspectRatio: 1,
      imageSize: PORTRAIT,
      position: { ...CENTERED, size: 0 },
    });

    expect(part.width).toBeGreaterThan(0);
  });
});
