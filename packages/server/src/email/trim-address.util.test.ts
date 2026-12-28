import { describe, expect, it } from 'vite-plus/test';

import { trimAddress } from './trim-address.util.ts';

describe('trimAddress', () => {
  it.each([
    { address: 'https://site.example/a.', expected: 'https://site.example/a' },
    {
      address: 'https://site.example/a?).',
      expected: 'https://site.example/a',
    },
    {
      address: 'https://site.example/a?t=x_-',
      expected: 'https://site.example/a?t=x_-',
    },
    { address: 'https://site.example/', expected: 'https://site.example/' },
    { address: '...', expected: '' },
  ])('cuts $address to $expected', ({ address, expected }) => {
    expect(trimAddress(address)).toBe(expected);
  });
});
