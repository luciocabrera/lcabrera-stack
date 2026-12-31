import type { Location } from 'react-router';

import { expect, it } from 'vite-plus/test';

import { toOffsetKey } from './toOffsetKey.util';

const visitOf = (key: string): Location => ({
  hash: '',
  key,
  mask: undefined,
  pathname: '/list',
  search: '',
  state: undefined,
});

it('is the same for one table on one history entry', () => {
  expect(toOffsetKey({ location: visitOf('a'), table: '0.0' })).toBe(
    toOffsetKey({ location: visitOf('a'), table: '0.0' }),
  );
});

it('differs between two visits to the same address', () => {
  expect(toOffsetKey({ location: visitOf('a'), table: '0.0' })).not.toBe(
    toOffsetKey({ location: visitOf('b'), table: '0.0' }),
  );
});

it('differs between two tables on one history entry', () => {
  expect(toOffsetKey({ location: visitOf('a'), table: '0.0' })).not.toBe(
    toOffsetKey({ location: visitOf('a'), table: '0.1' }),
  );
});
