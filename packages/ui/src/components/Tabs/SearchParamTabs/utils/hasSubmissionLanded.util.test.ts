import { describe, expect, it } from 'vite-plus/test';

import { hasSubmissionLanded } from './hasSubmissionLanded.util';

const location = {
  hash: '',
  key: 'submitted',
  mask: undefined,
  pathname: '/page',
  search: '',
  state: undefined,
};

const LANDED: Parameters<typeof hasSubmissionLanded>[0] = {
  errors: null,
  location,
  pathname: '/page',
  submittedLocation: location,
};

describe('hasSubmissionLanded', () => {
  it('is true at the location the submission went to', () => {
    expect(hasSubmissionLanded(LANDED)).toBe(true);
  });

  it.each([
    { change: { errors: { page: 'failed' } }, name: 'an error' },
    { change: { pathname: '/before' }, name: 'another page' },
    {
      change: { location: { ...location } },
      name: 'another navigation to the same URL',
    },
    { change: { submittedLocation: undefined }, name: 'no submission' },
  ])('is false after $name', ({ change }) => {
    expect(hasSubmissionLanded({ ...LANDED, ...change })).toBe(false);
  });
});
