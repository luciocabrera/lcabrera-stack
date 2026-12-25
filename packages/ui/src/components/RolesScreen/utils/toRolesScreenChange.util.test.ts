import { describe, expect, it } from 'vite-plus/test';

import { toRolesScreenChange } from './toRolesScreenChange.util';

describe('toRolesScreenChange', () => {
  it.each([
    {
      expected: { addedKeys: [], removedKeys: [] },
      grantedKeys: ['b', 'a'],
      name: 'nothing when the same keys come in another order',
      roleKeys: ['a', 'b'],
    },
    {
      expected: { addedKeys: ['c'], removedKeys: ['a'] },
      grantedKeys: ['b', 'c'],
      name: 'the keys ticked and the keys cleared',
      roleKeys: ['a', 'b'],
    },
    {
      expected: { addedKeys: ['a'], removedKeys: [] },
      grantedKeys: ['a'],
      name: 'every key for a role that held none',
      roleKeys: [],
    },
  ])('reports $name', ({ expected, grantedKeys, roleKeys }) => {
    expect(toRolesScreenChange({ grantedKeys, roleKeys })).toStrictEqual({
      ...expected,
      grantedKeys,
    });
  });
});
