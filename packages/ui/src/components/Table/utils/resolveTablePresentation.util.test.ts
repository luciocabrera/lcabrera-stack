import { describe, expect, it } from 'vite-plus/test';

import { resolveTablePresentation } from './resolveTablePresentation.util';

describe('resolveTablePresentation', () => {
  it('defaults to the virtual layout with every feature on', () => {
    expect(resolveTablePresentation({})).toStrictEqual({
      activeFilterChips: undefined,
      compactBelow: '40rem',
      compactLayout: 'none',
      emptyNotice: {},
      emptySearch: {},
      features: {
        columnMenu: true,
        details: false,
        resize: true,
        settings: true,
        sortSign: true,
        toolbar: true,
      },
      hasColumnLines: true,
      isStriped: true,
      layout: 'virtual',
      offeredActions: [],
      quickActionDefaults: [],
      quickActions: [],
      quickActionsKey: undefined,
      quickFilters: [],
      quickFiltersKey: undefined,
      savedQuickFilters: undefined,
      sortMode: 'multiple',
      sortSignKey: undefined,
      titleLevel: 2,
      verticalAlign: 'middle',
      viewMode: 'adaptive',
      viewSwitchKey: undefined,
    });
  });

  it('turns every feature off by default in the static layout', () => {
    expect(resolveTablePresentation({ layout: 'static' })).toStrictEqual({
      activeFilterChips: undefined,
      compactBelow: '40rem',
      compactLayout: 'none',
      emptyNotice: {},
      emptySearch: {},
      features: {
        columnMenu: false,
        details: false,
        resize: false,
        settings: false,
        sortSign: true,
        toolbar: false,
      },
      hasColumnLines: true,
      isStriped: true,
      layout: 'static',
      offeredActions: [],
      quickActionDefaults: [],
      quickActions: [],
      quickActionsKey: undefined,
      quickFilters: [],
      quickFiltersKey: undefined,
      savedQuickFilters: undefined,
      sortMode: 'multiple',
      sortSignKey: undefined,
      titleLevel: 2,
      verticalAlign: 'middle',
      viewMode: 'adaptive',
      viewSwitchKey: undefined,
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

  it.each([
    { expected: [], quickActions: undefined, what: 'none by default' },
    {
      expected: ['view', 'sortSigns'],
      quickActions: { defaults: ['sortSigns', 'view'] },
      what: 'the defaults, in one order',
    },
    {
      expected: ['view'],
      quickActions: { defaults: ['sortSigns'], saved: ['view'] },
      what: 'what the reader picked before the defaults',
    },
    {
      expected: [],
      quickActions: { defaults: ['view'], saved: [] },
      what: 'none where the reader turned them off',
    },
  ] as const)('has $what as quick actions', ({ expected, quickActions }) => {
    expect(
      resolveTablePresentation({
        compactLayout: 'cards',
        features: { columnMenu: true },
        layout: 'static',
        quickActions,
        sortSign: { key: 'orders' },
        viewSwitchKey: 'orders',
      }),
    ).toMatchObject({
      offeredActions: ['view', 'sortSigns'],
      quickActions: expected,
    });
  });

  it('leaves out a quick action the table has no use for', () => {
    expect(
      resolveTablePresentation({
        quickActions: { defaults: ['view', 'sortSigns'], key: 'orders' },
        sortSign: { key: 'orders' },
      }),
    ).toMatchObject({
      offeredActions: ['sortSigns'],
      quickActionDefaults: ['view', 'sortSigns'],
      quickActions: ['sortSigns'],
      quickActionsKey: 'orders',
    });
  });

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

  it('keeps the view the caller names', () => {
    expect(resolveTablePresentation({ viewMode: 'table' })).toMatchObject({
      viewMode: 'table',
    });
  });

  it.each([
    { compactLayout: 'cards', expected: 'orders', layout: 'static' },
    { compactLayout: 'none', expected: undefined, layout: 'static' },
    { compactLayout: 'cards', expected: undefined, layout: 'virtual' },
  ] as const)(
    'offers a view only where there are cards: $layout, $compactLayout',
    ({ compactLayout, expected, layout }) => {
      expect(
        resolveTablePresentation({
          compactLayout,
          layout,
          viewSwitchKey: 'orders',
        }).viewSwitchKey,
      ).toBe(expected);
    },
  );

  it.each([
    { expected: 'orders', features: { columnMenu: true } },
    { expected: undefined, features: { columnMenu: false } },
    { expected: undefined, features: { columnMenu: true, sortSign: false } },
  ])(
    'lets the reader hide the sort signs only where there are some: $features',
    ({ expected, features }) => {
      const { features: resolved, sortSignKey } = resolveTablePresentation({
        features,
        sortSign: { isHidden: true, key: 'orders' },
      });

      expect(sortSignKey).toBe(expected);
      expect(resolved.sortSign).toBe(false);
    },
  );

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
      details: false,
      resize: false,
      settings: false,
      sortSign: true,
      toolbar: true,
    });
    expect(
      resolveTablePresentation({
        features: { resize: false, settings: false },
      }).features,
    ).toStrictEqual({
      columnMenu: true,
      details: false,
      resize: false,
      settings: false,
      sortSign: true,
      toolbar: true,
    });
  });

  it('names the filters beside the bar once a table has quick filters', () => {
    const quickFilters = [{ columnKey: 'name' }];

    expect(resolveTablePresentation({ quickFilters }).activeFilterChips).toBe(
      'hidden-in-bar',
    );
    expect(
      resolveTablePresentation({ activeFilterChips: 'none', quickFilters })
        .activeFilterChips,
    ).toBe('none');
    expect(
      resolveTablePresentation({ activeFilterChips: 'all' }).activeFilterChips,
    ).toBe('all');
  });

  it.each([
    {
      args: {},
      expected: { quickFiltersKey: 'orders', savedQuickFilters: ['city'] },
      what: 'takes the filters the reader picked for the bar',
    },
    {
      args: { layout: 'static' },
      expected: { quickFiltersKey: undefined, savedQuickFilters: undefined },
      what: 'takes none of them in a table without its settings',
    },
    {
      args: { quickFilters: [] },
      expected: { quickFiltersKey: undefined, savedQuickFilters: undefined },
      what: 'takes none of them in a table without a bar',
    },
    {
      args: {
        quickFilterChoice: { canChoose: false, key: 'orders', saved: ['city'] },
      },
      expected: { quickFiltersKey: undefined, savedQuickFilters: undefined },
      what: 'takes none of them where the reader may not choose',
    },
  ] as const)('$what', ({ args, expected }) => {
    expect(
      resolveTablePresentation({
        quickFilterChoice: { key: 'orders', saved: ['city'] },
        quickFilters: [{ columnKey: 'status' }],
        ...args,
      }),
    ).toMatchObject(expected);
  });
});
