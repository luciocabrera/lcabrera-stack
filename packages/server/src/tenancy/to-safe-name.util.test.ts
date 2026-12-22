import { describe, expect, it } from 'vite-plus/test';

import { toSafeName } from './to-safe-name.util.ts';

describe('toSafeName', () => {
  it('quotes a name, so a reserved word is a name like any other', () => {
    expect(toSafeName('user')).toBe('"user"');
  });

  it.each(['app"; DROP ROLE x; --', 'App', "o'brien", ''])(
    'refuses %j',
    (name) => {
      expect(() => toSafeName(name)).toThrow('Unsafe identifier');
    },
  );
});
