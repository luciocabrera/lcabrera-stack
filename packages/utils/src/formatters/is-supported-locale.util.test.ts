import { describe, expect, it } from 'vite-plus/test';

import { isSupportedLocale } from './is-supported-locale.util';

describe('isSupportedLocale', () => {
  it.each(['es', 'en-GB', 'ar-EG', 'fa', 'sv-SE'])('accepts %s', (locale) => {
    expect(isSupportedLocale(locale)).toBe(true);
  });

  it.each(['zz', 'es_ES', '', 'not a locale'])('refuses "%s"', (locale) => {
    expect(isSupportedLocale(locale)).toBe(false);
  });

  it('refuses a missing locale', () => {
    expect(isSupportedLocale(undefined)).toBe(false);
  });
});
