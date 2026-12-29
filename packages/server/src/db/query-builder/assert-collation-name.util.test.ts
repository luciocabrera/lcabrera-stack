import { expect, it } from 'vite-plus/test';

import { assertCollationName } from './assert-collation-name.util.ts';

it.each([
  'C',
  'en_US.utf8',
  'es-x-icu',
  'de-u-co-phonebk-x-icu',
  'nl_NL@euro',
  `a${'b'.repeat(62)}`,
])('accepts %s', (collation) => {
  expect(() => {
    assertCollationName(collation);
  }).not.toThrow();
});

it.each(['', '-x-icu', 'es" DESC; --', 'es x', `a${'b'.repeat(63)}`])(
  'refuses %j',
  (collation) => {
    expect(() => {
      assertCollationName(collation);
    }).toThrow(
      new RangeError(`"${collation}" is not the name of a collation.`),
    );
  },
);
