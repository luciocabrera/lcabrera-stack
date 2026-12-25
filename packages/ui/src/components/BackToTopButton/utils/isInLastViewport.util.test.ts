import { describe, expect, it } from 'vite-plus/test';

import { isInLastViewport } from './isInLastViewport.util';

type EveryPositionArgs = {
  readonly scrollable: number;
  readonly viewportHeight: number;
};

type Metrics = Parameters<typeof isInLastViewport>[0];

type Row = readonly [
  documentHeight: number,
  viewportHeight: number,
  scrollTop: number,
  isShown: boolean,
];

const VIEWPORTS = [700, 800, 844, 900];

const isShownByPreviousRule = ({
  documentHeight,
  scrollTop,
  viewportHeight,
}: Metrics) =>
  scrollTop > viewportHeight &&
  documentHeight - scrollTop - viewportHeight < viewportHeight;

const ROW_TITLE =
  'a %ipx document in a %ipx viewport at scrollTop %i is shown: %s';

const expectRow = ([
  documentHeight,
  viewportHeight,
  scrollTop,
  isShown,
]: Row) => {
  expect(isInLastViewport({ documentHeight, scrollTop, viewportHeight })).toBe(
    isShown,
  );
};

const everyPosition = ({ scrollable, viewportHeight }: EveryPositionArgs) =>
  Array.from({ length: scrollable + 1 }, (_, scrollTop) => ({
    documentHeight: viewportHeight + scrollable,
    scrollTop,
    viewportHeight,
  }));

describe('isInLastViewport on a page that scrolls a quarter viewport or less', () => {
  it.for<Row>([
    [600, 800, 0, false],
    [800, 800, 0, false],
    [801, 800, 1, false],
    [1000, 800, 100, false],
    [1000, 800, 200, false],
    [1100, 900, 0, false],
    [1100, 900, 200, false],
  ])(ROW_TITLE, expectRow);

  it('is shown at the end of a page that scrolls one pixel more than a quarter viewport, and never at exactly a quarter', () => {
    expect([
      isInLastViewport({
        documentHeight: 1000,
        scrollTop: 200,
        viewportHeight: 800,
      }),
      isInLastViewport({
        documentHeight: 1001,
        scrollTop: 201,
        viewportHeight: 800,
      }),
    ]).toStrictEqual([false, true]);
  });
});

describe('isInLastViewport on a page between one and a quarter and three viewports tall', () => {
  it.for<Row>([
    [1100, 800, 200, false],
    [1100, 800, 201, true],
    [1100, 800, 300, true],
    [1298, 900, 0, false],
    [1298, 900, 225, false],
    [1298, 900, 226, true],
    [1298, 900, 398, true],
    [1200, 800, 200, false],
    [1200, 800, 201, true],
    [1200, 800, 400, true],
    [1266, 700, 0, false],
    [1266, 700, 283, false],
    [1266, 700, 284, true],
    [1266, 700, 566, true],
    [1600, 800, 400, false],
    [1600, 800, 401, true],
    [1600, 800, 800, true],
    [1971, 800, 585, false],
    [1971, 800, 586, true],
    [1971, 800, 1171, true],
    [2399, 800, 799, false],
    [2399, 800, 800, true],
  ])(ROW_TITLE, expectRow);
});

describe('isInLastViewport on a page three or more viewports tall', () => {
  it.for<Row>([
    [2400, 800, 0, false],
    [2400, 800, 800, false],
    [2400, 800, 801, true],
    [2400, 800, 1600, true],
    [4000, 800, 0, false],
    [4000, 800, 1600, false],
    [4000, 800, 2400, false],
    [4000, 800, 2401, true],
    [4000, 800, 3200, true],
  ])(ROW_TITLE, expectRow);

  it('agrees with the rule that needed a scroll past the first viewport at every position of a document three viewports or taller', () => {
    const positions = VIEWPORTS.flatMap((viewportHeight) =>
      [
        2 * viewportHeight,
        2 * viewportHeight + 1,
        3 * viewportHeight - 1,
        5 * viewportHeight,
      ].flatMap((scrollable) => everyPosition({ scrollable, viewportHeight })),
    );

    expect([
      positions.filter(
        (metrics) =>
          isInLastViewport(metrics) !== isShownByPreviousRule(metrics),
      ),
      positions.some((metrics) => isInLastViewport(metrics)),
      positions.every((metrics) => isInLastViewport(metrics)),
    ]).toStrictEqual([[], true, false]);
  });
});

describe('isInLastViewport while the document changes height', () => {
  it('stays true at the end of a page about one and a half viewports tall while its height changes by a few pixels', () => {
    expect(
      [1206, 1203, 1200, 1198, 1196, 1194, 1199, 1204].map((documentHeight) =>
        isInLastViewport({
          documentHeight,
          scrollTop: documentHeight - 800,
          viewportHeight: 800,
        }),
      ),
    ).toStrictEqual([true, true, true, true, true, true, true, true]);
  });

  it('stays false while a document shrinks near the top as the user scrolls, and turns true once past halfway', () => {
    const viewportHeight = 844;
    const frames = [
      { documentHeight: 1738, scrollTop: 0 },
      { documentHeight: 1718, scrollTop: 40 },
      { documentHeight: 1698, scrollTop: 80 },
      { documentHeight: 1678, scrollTop: 120 },
      { documentHeight: 1664, scrollTop: 160 },
      { documentHeight: 1664, scrollTop: 410 },
      { documentHeight: 1664, scrollTop: 411 },
      { documentHeight: 1664, scrollTop: 820 },
    ];

    expect(
      frames.map(({ documentHeight, scrollTop }) =>
        isInLastViewport({ documentHeight, scrollTop, viewportHeight }),
      ),
    ).toStrictEqual([false, false, false, false, false, false, true, true]);
  });
});
