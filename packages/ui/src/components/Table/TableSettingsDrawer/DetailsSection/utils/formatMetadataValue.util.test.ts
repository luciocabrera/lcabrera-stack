import { describe, expect, it } from 'vite-plus/test';

import { formatMetadataValue } from './formatMetadataValue.util';

const translations = { no: 'Nee', yes: 'Ja' };

describe('formatMetadataValue', () => {
  it('writes a boolean in the active translations', () => {
    expect(
      formatMetadataValue({ locale: 'nl', translations, value: true }),
    ).toBe('Ja');
    expect(
      formatMetadataValue({ locale: 'nl', translations, value: false }),
    ).toBe('Nee');
  });

  it('writes a number in the locale and a text as it is', () => {
    expect(
      formatMetadataValue({ locale: 'nl', translations, value: 12_345 }),
    ).toBe('12.345');
    expect(
      formatMetadataValue({ locale: 'nl', translations, value: '12345' }),
    ).toBe('12345');
  });
});
