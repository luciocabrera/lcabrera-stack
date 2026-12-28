import { describe, expect, it } from 'vite-plus/test';

import { toEmailFailure } from './to-email-failure.util.ts';

describe('toEmailFailure', () => {
  it.each([
    {
      message:
        'The idempotency key is not 1 to 256 printable ASCII characters without a space at either end.',
      reason: 'idempotency-key-malformed',
      status: 'refused',
    },
    {
      message: 'The idempotency key was used before for a different message.',
      reason: 'idempotency-key-reused',
      status: 'refused',
    },
    {
      message: 'The provider does not accept the API key.',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      message: 'The provider does not accept this message.',
      reason: 'message-rejected',
      status: 'refused',
    },
    {
      message: 'The provider failed to handle the request.',
      reason: 'provider-unavailable',
      status: 'retry',
    },
    {
      message: 'The sending quota of the account is used up.',
      reason: 'quota-exceeded',
      status: 'blocked',
    },
    {
      message: 'Too many requests in a short time.',
      reason: 'rate-limited',
      status: 'retry',
    },
    {
      message: 'The recipient is not one email address.',
      reason: 'recipient-malformed',
      status: 'refused',
    },
    {
      message: 'The reply address is not one email address.',
      reason: 'reply-to-malformed',
      status: 'refused',
    },
    {
      message: 'Another request with this idempotency key is in progress.',
      reason: 'request-in-progress',
      status: 'retry',
    },
    {
      message: 'The provider does not accept the sender.',
      reason: 'sender-rejected',
      status: 'blocked',
    },
    {
      message: 'Email is not set up.',
      reason: 'setup-incomplete',
      status: 'blocked',
    },
    {
      message: 'The subject holds a line break.',
      reason: 'subject-malformed',
      status: 'refused',
    },
    {
      message: 'The provider did not answer in time.',
      reason: 'timed-out',
      status: 'retry',
    },
    {
      message: 'The provider gave an answer that is not known here.',
      reason: 'unexpected-answer',
      status: 'blocked',
    },
    {
      message: 'The provider could not be reached.',
      reason: 'unreachable',
      status: 'retry',
    },
  ] as const)('answers $status for $reason', (failure) => {
    expect(toEmailFailure({ reason: failure.reason })).toEqual(failure);
  });

  it('puts the detail after the text', () => {
    expect(
      toEmailFailure({ detail: 'More.', reason: 'timed-out' }).message,
    ).toBe('The provider did not answer in time. More.');
  });
});
