import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { buildTechnicalRows } from './buildTechnicalRows.util';

const formatInteger = String;

describe('buildTechnicalRows', () => {
  it('gives every row its own key', () => {
    expect(
      buildTechnicalRows({
        density: 'Compact',
        enablePrefetch: true,
        formatInteger,
        hasColumnLines: false,
        initialPageSize: 50,
        isBordered: false,
        isStriped: true,
        loadMorePageSize: 25,
        locale: 'es',
        overscan: 5,
        persistenceKey: 'orders',
        rowHeight: 32,
        threshold: 10,
        translations: DEFAULT_TRANSLATIONS,
      }).map(({ key, value }) => [key, value]),
    ).toEqual([
      ['density', 'Compact'],
      ['is-bordered', 'No'],
      ['is-striped', 'Yes'],
      ['has-column-lines', 'No'],
      ['enable-prefetch', 'Yes'],
      ['initial-page-size', '50'],
      ['load-more-page-size', '25'],
      ['row-height', '32'],
      ['overscan', '5'],
      ['threshold', '10'],
      ['persistence-key', 'orders'],
    ]);
  });
});
