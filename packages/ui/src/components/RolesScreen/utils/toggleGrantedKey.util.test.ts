import { describe, expect, it } from 'vite-plus/test';

import { toggleGrantedKey } from './toggleGrantedKey.util';

describe('toggleGrantedKey', () => {
  it.each([
    { expected: ['a', 'c'], key: 'b', name: 'clears a key the role holds' },
    {
      expected: ['a', 'b', 'c', 'd'],
      key: 'd',
      name: 'adds a key the role lacks, last',
    },
  ])('$name', ({ expected, key }) => {
    expect(toggleGrantedKey({ grantedKeys: ['a', 'b', 'c'], key })).toEqual(
      expected,
    );
  });
});
