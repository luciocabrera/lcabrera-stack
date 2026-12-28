import { describe, expect, it } from 'vite-plus/test';

import { toEmailFailure } from './to-email-failure.util.ts';

describe('toEmailFailure', () => {
  it('takes the status and the text of the reason', () => {
    expect(toEmailFailure({ reason: 'quota-exceeded' })).toEqual({
      message: 'The sending quota of the account is used up.',
      reason: 'quota-exceeded',
      status: 'blocked',
    });
  });

  it('puts the detail after the text', () => {
    expect(
      toEmailFailure({ detail: 'More.', reason: 'timed-out' }).message,
    ).toBe('The provider did not answer in time. More.');
  });
});
