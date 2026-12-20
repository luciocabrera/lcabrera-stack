import { describe, expect, it } from 'vite-plus/test';

import { formatMetadataValue } from './formatMetadataValue.util';

const translations = { no: 'Nee', yes: 'Ja' };

describe('formatMetadataValue', () => {
  it('writes a boolean in the active translations', () => {
    expect(formatMetadataValue({ translations, value: true })).toBe('Ja');
    expect(formatMetadataValue({ translations, value: false })).toBe('Nee');
  });
});
