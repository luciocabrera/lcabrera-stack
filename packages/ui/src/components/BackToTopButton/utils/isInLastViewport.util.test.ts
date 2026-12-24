import { describe, expect, it } from 'vite-plus/test';

import { isInLastViewport } from './isInLastViewport.util';

const VIEWPORT = 800;

type ShownAtArgs = {
  readonly documentHeight: number;
  readonly scrollTop: number;
};

const isShownAt = ({ documentHeight, scrollTop }: ShownAtArgs) =>
  isInLastViewport({ documentHeight, scrollTop, viewportHeight: VIEWPORT });

describe('isInLastViewport', () => {
  it('is false at the top of a long page', () => {
    expect(isShownAt({ documentHeight: 4000, scrollTop: 0 })).toBe(false);
  });

  it('is false in the middle of a long page', () => {
    expect(isShownAt({ documentHeight: 4000, scrollTop: 1600 })).toBe(false);
  });

  it('turns true one pixel past exactly one viewport before the end', () => {
    expect([
      isShownAt({ documentHeight: 4000, scrollTop: 2400 }),
      isShownAt({ documentHeight: 4000, scrollTop: 2401 }),
    ]).toStrictEqual([false, true]);
  });

  it('is true at the end of a long page', () => {
    expect(isShownAt({ documentHeight: 4000, scrollTop: 3200 })).toBe(true);
  });

  it('is false at the end of a page barely longer than the viewport', () => {
    expect(isShownAt({ documentHeight: VIEWPORT + 1, scrollTop: 1 })).toBe(
      false,
    );
  });

  it('stays false within the first viewport of a page between two and three viewports long', () => {
    expect([
      isShownAt({ documentHeight: 1971, scrollTop: 172 }),
      isShownAt({ documentHeight: 1971, scrollTop: 800 }),
      isShownAt({ documentHeight: 1971, scrollTop: 801 }),
      isShownAt({ documentHeight: 1971, scrollTop: 1171 }),
    ]).toStrictEqual([false, false, true, true]);
  });

  it('never shows on a page two viewports long, which cannot scroll past its first viewport', () => {
    expect([
      isShownAt({ documentHeight: 1600, scrollTop: 799 }),
      isShownAt({ documentHeight: 1600, scrollTop: 800 }),
    ]).toStrictEqual([false, false]);
  });

  it('shows on a short page once it is scrolled past its first viewport', () => {
    expect([
      isShownAt({ documentHeight: 1700, scrollTop: 800 }),
      isShownAt({ documentHeight: 1700, scrollTop: 801 }),
    ]).toStrictEqual([false, true]);
  });

  it('does not flicker while a document shrinks near the top as the user scrolls', () => {
    const viewportHeight = 844;
    const frames = [
      { documentHeight: 1738, scrollTop: 0 },
      { documentHeight: 1718, scrollTop: 40 },
      { documentHeight: 1698, scrollTop: 80 },
      { documentHeight: 1678, scrollTop: 120 },
      { documentHeight: 1664, scrollTop: 160 },
      { documentHeight: 1664, scrollTop: 400 },
      { documentHeight: 1664, scrollTop: 820 },
    ];

    expect(
      frames.map(({ documentHeight, scrollTop }) =>
        isInLastViewport({ documentHeight, scrollTop, viewportHeight }),
      ),
    ).toStrictEqual([false, false, false, false, false, false, false]);
  });
});
