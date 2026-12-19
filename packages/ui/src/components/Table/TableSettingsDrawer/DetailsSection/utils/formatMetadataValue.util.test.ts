import { describe, expect, it } from 'vite-plus/test';

import { formatMetadataValue } from './formatMetadataValue.util';

const labels = { no: 'Nee', yes: 'Ja' };

describe('formatMetadataValue', () => {
  it('writes a boolean in the active labels', () => {
    expect(formatMetadataValue({ labels, value: true })).toBe('Ja');
    expect(formatMetadataValue({ labels, value: false })).toBe('Nee');
  });
});
