import { NavigationType } from 'react-router';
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
  historyAction: NavigationType.Replace,
  location,
  startLocation: location,
  submittedLocation: location,
};

describe('hasSubmissionLanded', () => {
  it('is true at the location the submission went to', () => {
    expect(hasSubmissionLanded(LANDED)).toBe(true);
  });

  it('is true at a redirect to the same page', () => {
    expect(
      hasSubmissionLanded({
        ...LANDED,
        location: { ...location, state: { _isRedirect: true } },
      }),
    ).toBe(true);
  });

  it.each([
    { change: { errors: { page: 'failed' } }, name: 'an error' },
    {
      change: { startLocation: { ...location, pathname: '/before' } },
      name: 'another page',
    },
    {
      change: { location: { ...location } },
      name: 'another navigation to the same URL',
    },
    { change: { submittedLocation: undefined }, name: 'no submission' },
  ])('is false after $name', ({ change }) => {
    expect(hasSubmissionLanded({ ...LANDED, ...change })).toBe(false);
  });
});
