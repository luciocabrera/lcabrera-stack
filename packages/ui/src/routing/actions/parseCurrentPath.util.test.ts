import { describe, expect, it } from 'vite-plus/test';

import { parseCurrentPath } from './parseCurrentPath.util';

describe('parseCurrentPath', () => {
  it('parses a path with its search params', () => {
    const url = parseCurrentPath('/grid?page=2');

    expect(url?.pathname).toBe('/grid');
    expect(url?.search).toBe('?page=2');
  });

  it.each([
    'https://evil.example/',
    '//evil.example',
    String.raw`/\evil.example`,
    '/.//evil.example',
    '/..//evil.example',
    'grid',
    '',
    'javascript:alert(1)',
    '/grid\tx',
    '/grid x',
  ])('refuses %j', (currentUrl) => {
    expect(parseCurrentPath(currentUrl)).toBeUndefined();
  });
});
