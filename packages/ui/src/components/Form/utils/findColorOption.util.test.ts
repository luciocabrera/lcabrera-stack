import { describe, expect, it } from 'vite-plus/test';

import { findColorOption } from './findColorOption.util';

const GREEN = { label: 'Green', value: '#2f855a' };
const RED = { label: 'Red', value: '#C53030' };

describe('findColorOption', () => {
  it.each([
    { expected: GREEN, value: '#2F855A' },
    { expected: RED, value: '#c53030' },
  ])('finds $value whatever the letter case', ({ expected, value }) => {
    expect(findColorOption({ options: [GREEN, RED], value })).toBe(expected);
  });

  it.each([
    { options: [GREEN, RED], value: '#123456' },
    { options: [GREEN, RED], value: '' },
    { options: [], value: '#2f855a' },
  ])('finds nothing for "$value" in $options', (args) => {
    expect(findColorOption(args)).toBeUndefined();
  });
});
