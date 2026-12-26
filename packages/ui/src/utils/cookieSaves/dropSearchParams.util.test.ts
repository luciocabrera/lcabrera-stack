import { describe, expect, it } from 'vite-plus/test';

import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

import { dropSearchParams } from './dropSearchParams.util';

describe('dropSearchParams', () => {
  it('keeps the cookie half of each entry and leaves out one without a cookie', () => {
    expect(
      dropSearchParams([
        {
          key: 'table',
          searchParamKey: 'sorting',
          searchParamValue: 'name.asc',
          value: 'sorted',
        },
        { searchParamKey: 'filters', searchParamValue: 'open' },
        { key: 'cleared', searchParamKey: '', searchParamValue: '' },
      ]),
    ).toEqual([
      buildPersistCookieEntry({ key: 'table', value: 'sorted' }),
      buildPersistCookieEntry({ key: 'cleared', value: '' }),
    ]);
  });
});
