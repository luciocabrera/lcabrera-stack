import { expect, it } from 'vite-plus/test';

import { isAccentFreeColumn } from './is-accent-free-column.util.ts';

it.each([
  { expected: true, ignoreAccents: true },
  { expected: false, ignoreAccents: false },
  { expected: true, ignoreAccents: ['city', 'name'] },
  { expected: false, ignoreAccents: ['city'] },
  { expected: false, ignoreAccents: [] },
])('answers $expected for $ignoreAccents', ({ expected, ignoreAccents }) => {
  expect(isAccentFreeColumn({ column: 'name', ignoreAccents })).toBe(expected);
});
