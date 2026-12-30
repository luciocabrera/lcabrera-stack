import { expect, it } from 'vite-plus/test';

import { toAccentFreeSql } from './to-accent-free-sql.util.ts';

it('splits the accents off an operand and removes them', () => {
  expect(toAccentFreeSql('"name"')).toBe(
    String.raw`regexp_replace(normalize("name", NFD), '[\u0300-\u036f]', '', 'g')`,
  );
});
