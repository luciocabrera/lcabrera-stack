import { describe, expect, it } from 'vite-plus/test';

import type { EmailFailureReason } from './email.types.ts';

import { toEmailFailure } from './to-email-failure.util.ts';

const EXPECTED = [
  'refused | idempotency-key-malformed | The idempotency key is not 1 to 256 printable ASCII characters without a space at either end.',
  'refused | idempotency-key-reused | The idempotency key was used before for a different message.',
  'blocked | key-rejected | The provider does not accept the API key.',
  'refused | message-rejected | The provider does not accept this message.',
  'retry | provider-unavailable | The provider failed to handle the request.',
  'blocked | quota-exceeded | The sending quota of the account is used up.',
  'retry | rate-limited | Too many requests in a short time.',
  'refused | recipient-malformed | The recipient is not one email address.',
  'refused | reply-to-malformed | The reply address is not one email address.',
  'retry | request-in-progress | Another request with this idempotency key is in progress.',
  'blocked | sender-rejected | The provider does not accept the sender.',
  'blocked | setup-incomplete | Email is not set up.',
  'refused | subject-malformed | The subject holds a line break.',
  'retry | timed-out | The provider did not answer in time.',
  'blocked | unexpected-answer | The provider gave an answer that is not known here.',
  'retry | unreachable | The provider could not be reached.',
];

describe('toEmailFailure', () => {
  it.each(EXPECTED)('reads %s', (line) => {
    const [status = '', reason = '', message = ''] = line.split(' | ', 3);

    expect(toEmailFailure({ reason: reason as EmailFailureReason })).toEqual({
      message,
      reason,
      status,
    });
  });

  it('puts the detail after the text', () => {
    expect(
      toEmailFailure({ detail: 'More.', reason: 'timed-out' }).message,
    ).toBe('The provider did not answer in time. More.');
  });
});
