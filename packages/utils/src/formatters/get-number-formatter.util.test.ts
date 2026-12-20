import { describe, expect, it } from 'vite-plus/test';

import { getNumberFormatter } from './get-number-formatter.util';

describe('getNumberFormatter', () => {
  it('reuses the formatter of the same locale and options', () => {
    const options = { maximumFractionDigits: 1 };

    expect(getNumberFormatter({ locale: 'es', options })).toBe(
      getNumberFormatter({ locale: 'es', options: { ...options } }),
    );
  });

  it('keeps locales and options apart', () => {
    expect([
      getNumberFormatter({ locale: 'de' }).format(1234.56),
      getNumberFormatter({ locale: 'en-GB' }).format(1234.56),
      getNumberFormatter({
        locale: 'de',
        options: { maximumFractionDigits: 0 },
      }).format(1234.56),
    ]).toStrictEqual(['1.234,56', '1,234.56', '1.235']);
  });

  it('falls back to the default locale', () => {
    expect(getNumberFormatter({ locale: 'es_ES' })).toBe(
      getNumberFormatter({}),
    );
    expect(getNumberFormatter({ locale: 'zz' }).resolvedOptions().locale).toBe(
      'en-US',
    );
  });
});
