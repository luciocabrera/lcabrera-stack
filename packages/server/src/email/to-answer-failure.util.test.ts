import { describe, expect, it } from 'vite-plus/test';

import { toAnswerFailure } from './to-answer-failure.util.ts';

const BY_NAME = [
  '418 dns_lookup_failed retry provider-unavailable',
  '418 internal_server_error retry provider-unavailable',
  '418 invalid_access blocked key-rejected',
  '418 invalid_api_key blocked key-rejected',
  '418 invalid_from_address blocked sender-rejected',
  '418 invalid_parameter refused message-rejected',
  '418 invalid_permission blocked key-rejected',
  '429 rate_limit_exceeded retry rate-limited',
  '429 daily_quota_exceeded blocked quota-exceeded',
  '429 monthly_quota_exceeded blocked quota-exceeded',
  '409 concurrent_idempotent_requests retry request-in-progress',
  '409 invalid_idempotent_request refused idempotency-key-reused',
  '400 invalid_idempotency_key refused idempotency-key-malformed',
  '401 missing_api_key blocked key-rejected',
  '401 restricted_api_key blocked key-rejected',
  '403 restricted_api_key blocked key-rejected',
  '403 suspended_api_key blocked key-rejected',
  '401 validation_error blocked key-rejected',
  '403 validation_error blocked sender-rejected',
  '400 validation_error refused message-rejected',
  '422 validation_error refused message-rejected',
  '422 missing_required_field refused message-rejected',
  '500 application_error retry provider-unavailable',
  '503 service_unavailable retry provider-unavailable',
];

const BY_STATUS = [
  '400 refused message-rejected',
  '401 blocked key-rejected',
  '403 blocked unexpected-answer',
  '307 blocked unexpected-answer',
  '408 retry provider-unavailable',
  '409 retry request-in-progress',
  '413 refused message-rejected',
  '422 refused message-rejected',
  '429 retry rate-limited',
  '502 retry provider-unavailable',
];

type ClassifyArgs = {
  readonly body?: unknown;
  readonly httpStatus: number;
};

const classify = ({ body, httpStatus }: ClassifyArgs) => {
  const { reason, status } = toAnswerFailure({ body, httpStatus });

  return [status, reason];
};

describe('toAnswerFailure', () => {
  it.each(BY_NAME)('reads %s', (line) => {
    const [code, name, status, reason] = line.split(' ', 4);
    const httpStatus = Number(code);
    const failure = toAnswerFailure({
      body: { message: 'Text', name },
      httpStatus,
    });

    expect(failure).toMatchObject({ reason, status });
    expect(failure.message).toContain(
      ` Resend answered ${httpStatus} ${name}.`,
    );
  });

  it('reads a wrong key from the text of a bad request', () => {
    expect(
      classify({
        body: { message: 'API key is invalid', name: 'validation_error' },
        httpStatus: 400,
      }),
    ).toEqual(['blocked', 'key-rejected']);
  });

  it('blocks a name it does not know, on a status it does not know', () => {
    expect(classify({ body: { name: 'not_found' }, httpStatus: 404 })).toEqual([
      'blocked',
      'unexpected-answer',
    ]);
  });

  it('trusts the name over the status', () => {
    expect(
      classify({ body: { name: 'daily_quota_exceeded' }, httpStatus: 400 }),
    ).toEqual(['blocked', 'quota-exceeded']);
  });

  it.each(BY_STATUS)('falls back to the status without a name: %s', (line) => {
    const [code, status, reason] = line.split(' ', 3);
    const httpStatus = Number(code);

    expect(classify({ httpStatus })).toEqual([status, reason]);
    expect(classify({ body: { name: 'constructor' }, httpStatus })).toEqual([
      status,
      reason,
    ]);
  });

  it('repeats a name it knows and no other text of the provider', () => {
    expect(
      toAnswerFailure({
        body: { message: 'person@acme.example', name: 'validation_error' },
        httpStatus: 422,
      }).message,
    ).toBe(
      'The provider does not accept this message. Resend answered 422 validation_error.',
    );
    expect(
      toAnswerFailure({
        body: { message: 're_secret', name: 'person@acme.example' },
        httpStatus: 500,
      }).message,
    ).toBe('The provider failed to handle the request. Resend answered 500.');
  });
});
