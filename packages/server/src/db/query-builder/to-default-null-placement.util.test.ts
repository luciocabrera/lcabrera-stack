import { expect, it } from 'vite-plus/test';

import { toDefaultNullPlacement } from './to-default-null-placement.util.ts';

it('puts NULL where Postgres does: last ascending, first descending', () => {
  expect(toDefaultNullPlacement('asc')).toBe('last');
  expect(toDefaultNullPlacement('desc')).toBe('first');
});
