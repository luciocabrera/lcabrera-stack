import { describe, expect, it } from 'vite-plus/test';

import { parsePersistCookieEntries } from './parsePersistCookieEntries.util';

describe('parsePersistCookieEntries', () => {
  it('returns the entries of a well-formed list', () => {
    const entries = [
      { key: 'theme', searchParamKey: '', searchParamValue: '', value: 'dark' },
      { searchParamKey: 'page', searchParamValue: '2' },
    ];

    expect(parsePersistCookieEntries(JSON.stringify(entries))).toEqual(entries);
  });

  it.each([
    '{',
    '',
    'null',
    '{}',
    '[null]',
    '[{"searchParamKey":""}]',
    '[{"key":true,"searchParamKey":"","searchParamValue":""}]',
    '[{"value":2,"searchParamKey":"","searchParamValue":""}]',
  ])('returns undefined for %s', (raw) => {
    expect(parsePersistCookieEntries(raw)).toBeUndefined();
  });
});
