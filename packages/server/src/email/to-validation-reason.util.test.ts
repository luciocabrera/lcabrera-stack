import { describe, expect, it } from 'vite-plus/test';

import { toValidationReason } from './to-validation-reason.util.ts';

describe('toValidationReason', () => {
  it('needs no text to read a 403', () => {
    expect(toValidationReason({ httpStatus: 403, message: undefined })).toBe(
      'sender-rejected',
    );
    expect(
      toValidationReason({ httpStatus: 422, message: undefined }),
    ).toBeUndefined();
  });

  it.each([
    { httpStatus: 400, message: 'API key is invalid', reason: 'key-rejected' },
    { httpStatus: 401, message: 'API key is invalid', reason: 'key-rejected' },
    {
      httpStatus: 403,
      message:
        'The `acme.example` domain is not verified. Please, add and verify your domain.',
      reason: 'sender-rejected',
    },
    {
      httpStatus: 403,
      message:
        'You can only send testing emails to your own email address (`a@acme.example`).',
      reason: 'sender-rejected',
    },
    {
      httpStatus: 422,
      message:
        'Invalid `from` field. The email address needs to follow the format.',
      reason: 'sender-rejected',
    },
    { httpStatus: 422, message: 'Invalid `to` field.', reason: undefined },
    {
      httpStatus: 400,
      message: 'Invalid `to` field: `API key is invalid`.',
      reason: undefined,
    },
  ])(
    'reads $httpStatus "$message" as $reason',
    ({ httpStatus, message, reason }) => {
      expect(toValidationReason({ httpStatus, message })).toBe(reason);
    },
  );
});
