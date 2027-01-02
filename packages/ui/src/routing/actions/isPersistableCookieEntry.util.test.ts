import { describe, expect, it } from 'vite-plus/test';

import { MAX_COOKIE_ENTRY_VALUE_LENGTH } from '#ui/constants/globalSettings.constants';

import { isPersistableCookieEntry } from './isPersistableCookieEntry.util';

type CookieCase = {
  readonly key: string;
  readonly value: string;
};

const entry = ({ key, value }: CookieCase) => ({
  key,
  searchParamKey: '',
  searchParamValue: '',
  value,
});

const VERSIONED = JSON.stringify({ value: {}, version: 1 });

describe('isPersistableCookieEntry', () => {
  it.each([
    { key: 'theme', value: 'dark' },
    { key: 'my-app-theme', value: 'light' },
    { key: 'my-app-theme', value: '' },
    { key: 'my-app-language', value: 'nl' },
    { key: 'global-settings', value: VERSIONED },
    { key: 'my-app-table-widths', value: 'aaaaabbbbcccc' },
    { key: 'table-state-grid-columnOrder', value: VERSIONED },
    { key: 'table-state-my-app-grid-uiFlags', value: VERSIONED },
  ])('accepts $key=$value', (cookieCase) => {
    expect(isPersistableCookieEntry(entry(cookieCase))).toBe(true);
  });

  it('accepts an entry that only changes a query param', () => {
    expect(
      isPersistableCookieEntry({
        searchParamKey: 'page',
        searchParamValue: '2',
      }),
    ).toBe(true);
  });

  it.each([
    { key: 'session', value: '' },
    { key: 'my-app-theme', value: 'system' },
    { key: 'global-settings', value: '{"version":2}' },
    { key: 'my-app-table-widths', value: 'plain' },
    { key: 'table-state-grid-sorting', value: 'plain' },
    { key: 'a;b-theme', value: 'dark' },
  ])('refuses $key=$value', (cookieCase) => {
    expect(isPersistableCookieEntry(entry(cookieCase))).toBe(false);
  });

  it('refuses a value longer than MAX_COOKIE_ENTRY_VALUE_LENGTH', () => {
    const value = 'a'.repeat(MAX_COOKIE_ENTRY_VALUE_LENGTH + 1);

    expect(isPersistableCookieEntry(entry({ key: 'language', value }))).toBe(
      false,
    );
  });
});
