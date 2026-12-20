import { describe, expect, it } from 'vite-plus/test';

import { resolveTablePresentation } from './resolveTablePresentation.util';

describe('resolveTablePresentation', () => {
  it('defaults to the virtual layout with every feature on', () => {
    expect(resolveTablePresentation({})).toStrictEqual({
      features: {
        columnMenu: true,
        resize: true,
        settings: true,
        toolbar: true,
      },
      hasColumnLines: true,
      isStriped: true,
      layout: 'virtual',
      titleLevel: 2,
    });
  });

  it('turns every feature off by default in the static layout', () => {
    expect(resolveTablePresentation({ layout: 'static' })).toStrictEqual({
      features: {
        columnMenu: false,
        resize: false,
        settings: false,
        toolbar: false,
      },
      hasColumnLines: true,
      isStriped: true,
      layout: 'static',
      titleLevel: 2,
    });
  });

  it.each(['static', 'virtual'] as const)(
    'keeps the stripes and the column lines apart in the %s layout',
    (layout) => {
      expect(
        resolveTablePresentation({ isStriped: false, layout }),
      ).toMatchObject({ hasColumnLines: true, isStriped: false });
      expect(
        resolveTablePresentation({ hasColumnLines: false, layout }),
      ).toMatchObject({ hasColumnLines: false, isStriped: true });
    },
  );

  it('keeps each feature the caller names and defaults the rest', () => {
    expect(
      resolveTablePresentation({
        features: { columnMenu: true, toolbar: true },
        layout: 'static',
      }).features,
    ).toStrictEqual({
      columnMenu: true,
      resize: false,
      settings: false,
      toolbar: true,
    });
    expect(
      resolveTablePresentation({
        features: { resize: false, settings: false },
      }).features,
    ).toStrictEqual({
      columnMenu: true,
      resize: false,
      settings: false,
      toolbar: true,
    });
  });
});
