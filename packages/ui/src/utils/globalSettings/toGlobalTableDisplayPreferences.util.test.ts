import { describe, expect, it } from 'vite-plus/test';

import { toGlobalTableDisplayPreferences } from './toGlobalTableDisplayPreferences.util';

describe('toGlobalTableDisplayPreferences', () => {
  it('keeps every level that names a density', () => {
    expect(
      toGlobalTableDisplayPreferences({
        density: 'comfortable',
        headerDensity: 'dense',
        titleDensity: 'spacious',
      }),
    ).toStrictEqual({
      density: 'comfortable',
      headerDensity: 'dense',
      quickActions: undefined,
      quickFilters: undefined,
      sortSigns: undefined,
      titleDensity: 'spacious',
      views: undefined,
    });
  });

  it('drops a value that is not a density', () => {
    expect(
      toGlobalTableDisplayPreferences({
        density: 'huge',
        headerDensity: 3,
        titleDensity: 'tall',
      }),
    ).toStrictEqual({
      density: undefined,
      headerDensity: undefined,
      quickActions: undefined,
      quickFilters: undefined,
      sortSigns: undefined,
      titleDensity: undefined,
      views: undefined,
    });
  });

  it('keeps the view of a table and drops one it does not know', () => {
    expect(
      toGlobalTableDisplayPreferences({
        views: { orders: 'cards', visits: 'grid' },
      })?.views,
    ).toStrictEqual({ orders: 'cards' });
  });

  it('keeps the quick actions of a table', () => {
    expect(
      toGlobalTableDisplayPreferences({ quickActions: { orders: ['view'] } })
        ?.quickActions,
    ).toStrictEqual({ orders: ['view'] });
  });

  it('keeps the tables whose sort signs are hidden', () => {
    expect(
      toGlobalTableDisplayPreferences({
        sortSigns: { orders: 'hidden', visits: true },
      })?.sortSigns,
    ).toStrictEqual({ orders: 'hidden' });
  });

  it('reads nothing from a value that is not an object', () => {
    expect(toGlobalTableDisplayPreferences('compact')).toBeUndefined();
  });

  it('keeps the filters a reader put in the bar of a table', () => {
    expect(
      toGlobalTableDisplayPreferences({
        quickFilters: { orders: ['status'], visits: [1] },
      })?.quickFilters,
    ).toStrictEqual({ orders: ['status'] });
  });
});
