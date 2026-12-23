import { describe, expect, it } from 'vite-plus/test';

import { trimTrailingSlashes } from './trim-trailing-slashes.util';

describe('trimTrailingSlashes', () => {
  it.each([
    { expected: '/es/sobre', pathname: '/es/sobre' },
    { expected: '/es/sobre', pathname: '/es/sobre/' },
    { expected: '/es/sobre', pathname: '/es/sobre///' },
    { expected: '/es//sobre', pathname: '/es//sobre/' },
    { expected: '', pathname: '/' },
    { expected: '', pathname: '//' },
    { expected: '', pathname: '' },
  ])('trims $pathname to $expected', ({ expected, pathname }) => {
    expect(trimTrailingSlashes(pathname)).toBe(expected);
  });

  it('trims a long run of slashes in linear time', () => {
    const run = '/'.repeat(200_000);

    expect(trimTrailingSlashes(`/es/sobre${run}`)).toBe('/es/sobre');
    expect(trimTrailingSlashes(`${run}x`)).toBe(`${run}x`);
  });
});
