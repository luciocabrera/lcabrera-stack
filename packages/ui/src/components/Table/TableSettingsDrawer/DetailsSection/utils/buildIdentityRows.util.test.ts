import { describe, expect, it } from 'vite-plus/test';

import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext';

import { buildIdentityRows } from './buildIdentityRows.util';

const translations = DEFAULT_TRANSLATIONS.tableSettings;

describe('buildIdentityRows', () => {
  it('gives every row its own key', () => {
    expect(
      buildIdentityRows({
        schemaName: 'public',
        tableName: 'orders',
        title: 'Orders',
        translations,
      }).map(({ key, value }) => [key, value]),
    ).toEqual([
      ['title', 'Orders'],
      ['table-name', 'orders'],
      ['schema-name', 'public'],
    ]);
  });

  it('leaves out a row with no value', () => {
    expect(buildIdentityRows({ translations })).toEqual([]);
  });
});
