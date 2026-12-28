import { describe, expect, it } from 'vite-plus/test';

import { resolveTablePresentation } from './resolveTablePresentation.util';

describe('resolveTablePresentation', () => {
  it('defaults to the virtual layout with every feature on', () => {
    expect(resolveTablePresentation({})).toStrictEqual({
      compactBelow: '40rem',
      compactLayout: 'none',
      features: {
        columnMenu: true,
        resize: true,
        settings: true,
        toolbar: true,
      },
      hasColumnLines: true,
      isStriped: true,
      layout: 'virtual',
      sortMode: 'multiple',
      titleLevel: 2,
      verticalAlign: 'middle',
    });
  });

  it('turns every feature off by default in the static layout', () => {
    expect(resolveTablePresentation({ layout: 'static' })).toStrictEqual({
      compactBelow: '40rem',
      compactLayout: 'none',
      features: {
        columnMenu: false,
        resize: false,
        settings: false,
        toolbar: false,
      },
      hasColumnLines: true,
      isStriped: true,
      layout: 'static',
      sortMode: 'multiple',
      titleLevel: 2,
      verticalAlign: 'middle',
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

  it('keeps the width the caller names', () => {
    expect(resolveTablePresentation({ compactBelow: '64rem' })).toMatchObject({
      compactBelow: '64rem',
    });
  });

  it('keeps cards to the static layout', () => {
    expect(
      resolveTablePresentation({ compactLayout: 'cards', layout: 'static' }),
    ).toMatchObject({ compactLayout: 'cards' });
    expect(resolveTablePresentation({ compactLayout: 'cards' })).toMatchObject({
      compactLayout: 'none',
    });
  });

  it('keeps the top alignment to the static layout', () => {
    expect(
      resolveTablePresentation({ layout: 'static', verticalAlign: 'top' }),
    ).toMatchObject({ verticalAlign: 'top' });
    expect(resolveTablePresentation({ verticalAlign: 'top' })).toMatchObject({
      verticalAlign: 'middle',
    });
  });

  it('keeps the sort mode the caller names', () => {
    expect(resolveTablePresentation({ sortMode: 'single' })).toMatchObject({
      sortMode: 'single',
    });
  });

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
