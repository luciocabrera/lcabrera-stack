import { describe, expect, it } from 'vite-plus/test';

import { toSessionTarget } from './to-session-target.util.ts';

describe('toSessionTarget', () => {
  it('quotes both names, so a reserved word is a name like any other', () => {
    expect(toSessionTarget({ schema: 'select', table: 'user' })).toBe(
      '"select"."user"',
    );
  });

  it.each([
    { schema: 'app"; --', table: 'sessions' },
    { schema: 'app', table: 'Sessions' },
  ])('refuses $schema with $table, as insertRow does', (target) => {
    expect(() => toSessionTarget(target)).toThrow('Unsafe identifier');
  });
});
