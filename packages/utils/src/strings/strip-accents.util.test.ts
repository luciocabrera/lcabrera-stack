import { expect, it } from 'vite-plus/test';

import { stripAccents } from './strip-accents.util';

it.each([
  { expected: 'Maria Pena', value: 'María Peña' },
  { expected: 'Maria', value: 'María'.normalize('NFD') },
  { expected: 'AEIOU Celik', value: 'ÀÉÎÕÜ Çelik' },
  { expected: 'Angstrom', value: 'Ångström' },
  { expected: 'Maria', value: 'Maria' },
  { expected: '', value: '' },
])('takes the accents off $value', ({ expected, value }) => {
  expect(stripAccents(value)).toBe(expected);
});

it('keeps a letter that is not a letter with an accent', () => {
  expect(stripAccents('Øre Straße Łódź')).toBe('Øre Straße Łodz');
});

it('takes off the whole block of accents and no other mark', () => {
  const first = String.fromCodePoint(0x3_00);
  const last = String.fromCodePoint(0x3_6f);
  const before = String.fromCodePoint(0x2_ff);
  const after = String.fromCodePoint(0x4_83);

  expect(stripAccents(`a${before}${first}${last}${after}b`)).toBe(
    `a${before}${after}b`,
  );
});
