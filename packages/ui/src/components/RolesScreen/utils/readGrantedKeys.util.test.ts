import { describe, expect, it } from 'vite-plus/test';

import { readGrantedKeys } from './readGrantedKeys.util';

describe('readGrantedKeys', () => {
  it.each([
    {
      expected: ['a', 'b'],
      name: 'a list of keys as it is',
      value: ['a', 'b'],
    },
    { expected: ['a'], name: 'only the strings of a list', value: ['a', 1] },
    { expected: [], name: 'no keys from a value that is no list', value: 'a' },
  ])('reads $name', ({ expected, value }) => {
    expect(readGrantedKeys(value)).toStrictEqual(expected);
  });
});
