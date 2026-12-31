import { describe, expect, it } from 'vite-plus/test';

import { resolveNextDefaultSorting } from './resolveNextDefaultSorting.util';

describe('resolveNextDefaultSorting', () => {
  it.each([
    {
      args: { isDefaultKept: false, isStartRestored: true, wasActive: false },
      expected: true,
      name: 'puts the starting order back in use',
    },
    {
      args: { isDefaultKept: false, isStartRestored: false, wasActive: true },
      expected: false,
      name: 'ends the starting order for another sort',
    },
    {
      args: { isDefaultKept: true, isStartRestored: false, wasActive: true },
      expected: undefined,
      name: 'changes nothing while the starting order stays',
    },
    {
      args: { isDefaultKept: true, isStartRestored: true, wasActive: true },
      expected: undefined,
      name: 'writes nothing when the starting order is accepted unchanged',
    },
    {
      args: { isDefaultKept: false, isStartRestored: false, wasActive: false },
      expected: undefined,
      name: 'changes nothing for one sort of the reader after another',
    },
  ])('$name', ({ args, expected }) => {
    expect(resolveNextDefaultSorting(args)).toBe(expected);
  });
});
