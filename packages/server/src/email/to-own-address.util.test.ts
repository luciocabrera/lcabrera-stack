import { describe, expect, it } from 'vite-plus/test';

import { toOwnAddress } from './to-own-address.util.ts';

const origin = 'https://site.example';

describe('toOwnAddress', () => {
  it.each([
    { address: 'https://site.example', expected: 'https://site.example/' },
    {
      address: 'https://site.example/a?b=1#c',
      expected: 'https://site.example/a?b=1#c',
    },
    {
      address: 'HTTPS://SITE.example:443/a',
      expected: 'https://site.example/a',
    },
  ])('takes $address', ({ address, expected }) => {
    expect(toOwnAddress({ address, origin })).toBe(expected);
  });

  it.each([
    'https://site.example.evil.test/',
    'https://site.example@evil.test/',
    'https://site.example:a@evil.test/',
    'https://evil.test@site.example/',
    'https://:evil.test@site.example/',
    String.raw`https://site.example\@evil.test/`,
    'https://evil.test/https://site.example/',
    'http://site.example/',
    'https://site.example:8443/',
    'https://www.site.example/',
    'https://',
  ])('refuses %s', (address) => {
    expect(toOwnAddress({ address, origin })).toBeUndefined();
  });

  it('refuses everything for an origin that is none', () => {
    expect(
      toOwnAddress({ address: 'https://site.example/', origin: 'site' }),
    ).toBeUndefined();
  });
});
