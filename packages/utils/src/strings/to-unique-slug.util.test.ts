import { expect, it } from 'vite-plus/test';

import { toUniqueSlug } from './to-unique-slug.util';

it.each([
  { expected: 'post', taken: [] },
  { expected: 'post', taken: ['post-2', 'other'] },
  { expected: 'post-2', taken: ['post'] },
  { expected: 'post-2', taken: ['post', 'post-3'] },
  { expected: 'post-4', taken: ['post', 'post-2', 'post-3'] },
])('answers $expected when $taken are taken', ({ expected, taken }) => {
  expect(toUniqueSlug({ slug: 'post', takenSlugs: new Set(taken) })).toBe(
    expected,
  );
});
