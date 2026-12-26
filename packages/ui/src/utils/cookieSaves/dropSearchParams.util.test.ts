import { describe, expect, it } from 'vite-plus/test';

import { buildPersistCookieEntry } from '#ui/routing/actions/buildPersistCookieEntry.util';

import { dropSearchParams } from './dropSearchParams.util';

describe('dropSearchParams', () => {
  it('keeps everything but the search param, and leaves out an entry without a cookie', () => {
    expect(
      dropSearchParams([
        {
          key: 'table',
          searchParamKey: 'sorting',
          searchParamValue: 'name.asc',
          value: 'sorted',
        },
        { searchParamKey: 'filters', searchParamValue: 'open' },
        {
          isNamedTheme: true,
          key: 'theme',
          searchParamKey: '',
          searchParamValue: '',
          value: 'forest',
        },
      ]),
    ).toEqual([
      buildPersistCookieEntry({ key: 'table', value: 'sorted' }),
      {
        ...buildPersistCookieEntry({ key: 'theme', value: 'forest' }),
        isNamedTheme: true,
      },
    ]);
  });
});
