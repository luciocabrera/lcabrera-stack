import { describe, expect, it } from 'vite-plus/test';

import { resolveCellLayout } from './resolveCellLayout.util';

const PIN = {
  isFirstPinnedRight: false,
  isLastPinnedLeft: true,
  offset: 0,
  side: 'left',
} as const;

const resolveSigned = (args: object) =>
  resolveCellLayout({
    col: {},
    hasSortSign: true,
    layout: 'static',
    ...args,
  });

describe('resolveCellLayout', () => {
  it('adds nothing for a plain column in the virtual layout', () => {
    expect(resolveCellLayout({ col: {} })).toStrictEqual({
      align: undefined,
      isFill: undefined,
      isNumeric: undefined,
      staticWidths: undefined,
    });
  });

  it('carries the declared alignment in both layouts', () => {
    expect(resolveCellLayout({ col: { align: 'end' } }).align).toBe('end');
    expect(
      resolveCellLayout({
        col: { align: 'center' },

        layout: 'static',
      }).align,
    ).toBe('center');
  });

  it('grows a fill column only while it is unsized and unpinned', () => {
    const fill = { width: 'fill' } as const;

    expect(resolveCellLayout({ col: fill }).isFill).toBe(true);
    expect(
      resolveCellLayout({ col: fill, sizedWidth: 90 }).isFill,
    ).toBeUndefined();
    expect(
      resolveCellLayout({ col: fill, pinInfo: PIN }).isFill,
    ).toBeUndefined();
  });

  it('gives a static cell its declared widths and never the flex growth', () => {
    expect(
      resolveCellLayout({
        col: { minWidth: 40, width: 'fill' },

        layout: 'static',
      }),
    ).toStrictEqual({
      align: undefined,
      isFill: undefined,
      isNumeric: undefined,
      staticWidths: { maxWidth: undefined, minWidth: 40, width: '100%' },
    });
  });

  it('keeps room for the sort sign in a static column its cells size', () => {
    expect(resolveSigned({})).toHaveProperty('hasSignRoom', true);
    expect(
      [
        { hasSortSign: false },
        { layout: 'virtual' },
        { pinInfo: PIN },
        { col: { maxWidth: 90 } },
      ].map((args) => 'hasSignRoom' in resolveSigned(args)),
    ).toStrictEqual([false, false, false, false]);
  });

  it.each(['static', 'virtual'] as const)(
    'marks a number or currency column numeric in the %s layout, and no other',
    (layout) => {
      expect(
        resolveCellLayout({ col: { dataType: 'number' }, layout }).isNumeric,
      ).toBe(true);
      expect(
        resolveCellLayout({ col: { dataType: 'currency' }, layout }).isNumeric,
      ).toBe(true);
      expect(
        resolveCellLayout({ col: { dataType: 'date' }, layout }).isNumeric,
      ).toBeUndefined();
      expect(resolveCellLayout({ col: {}, layout }).isNumeric).toBeUndefined();
    },
  );
});
