import { describe, expect, it } from 'vite-plus/test';

import { toAnswerFailure } from './to-answer-failure.util.ts';

type ClassifyArgs = {
  readonly body?: unknown;
  readonly httpStatus: number;
};

const classify = ({ body, httpStatus }: ClassifyArgs) => {
  const { reason, status } = toAnswerFailure({ body, httpStatus });

  return [status, reason];
};

describe('toAnswerFailure', () => {
  it.each([
    {
      httpStatus: 418,
      name: 'dns_lookup_failed',
      reason: 'provider-unavailable',
      status: 'retry',
    },
    {
      httpStatus: 418,
      name: 'internal_server_error',
      reason: 'provider-unavailable',
      status: 'retry',
    },
    {
      httpStatus: 418,
      name: 'invalid_access',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 418,
      name: 'invalid_api_key',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 418,
      name: 'invalid_from_address',
      reason: 'sender-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 418,
      name: 'invalid_parameter',
      reason: 'message-rejected',
      status: 'refused',
    },
    {
      httpStatus: 418,
      name: 'invalid_permission',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 429,
      name: 'rate_limit_exceeded',
      reason: 'rate-limited',
      status: 'retry',
    },
    {
      httpStatus: 429,
      name: 'daily_quota_exceeded',
      reason: 'quota-exceeded',
      status: 'blocked',
    },
    {
      httpStatus: 429,
      name: 'monthly_quota_exceeded',
      reason: 'quota-exceeded',
      status: 'blocked',
    },
    {
      httpStatus: 409,
      name: 'concurrent_idempotent_requests',
      reason: 'request-in-progress',
      status: 'retry',
    },
    {
      httpStatus: 409,
      name: 'invalid_idempotent_request',
      reason: 'idempotency-key-reused',
      status: 'refused',
    },
    {
      httpStatus: 400,
      name: 'invalid_idempotency_key',
      reason: 'idempotency-key-malformed',
      status: 'refused',
    },
    {
      httpStatus: 401,
      name: 'missing_api_key',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 401,
      name: 'restricted_api_key',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 403,
      name: 'restricted_api_key',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 403,
      name: 'suspended_api_key',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 401,
      name: 'validation_error',
      reason: 'key-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 403,
      name: 'validation_error',
      reason: 'sender-rejected',
      status: 'blocked',
    },
    {
      httpStatus: 400,
      name: 'validation_error',
      reason: 'message-rejected',
      status: 'refused',
    },
    {
      httpStatus: 422,
      name: 'validation_error',
      reason: 'message-rejected',
      status: 'refused',
    },
    {
      httpStatus: 422,
      name: 'missing_required_field',
      reason: 'message-rejected',
      status: 'refused',
    },
    {
      httpStatus: 500,
      name: 'application_error',
      reason: 'provider-unavailable',
      status: 'retry',
    },
    {
      httpStatus: 503,
      name: 'service_unavailable',
      reason: 'provider-unavailable',
      status: 'retry',
    },
  ])(
    'reads $httpStatus $name as $status, $reason',
    ({ httpStatus, name, reason, status }) => {
      const failure = toAnswerFailure({
        body: { message: 'Text', name },
        httpStatus,
      });

      expect(failure).toMatchObject({ reason, status });
      expect(failure.message).toContain(
        ` Resend answered ${httpStatus} ${name}.`,
      );
    },
  );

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

  it.each([
    { httpStatus: 400, reason: 'message-rejected', status: 'refused' },
    { httpStatus: 401, reason: 'key-rejected', status: 'blocked' },
    { httpStatus: 403, reason: 'unexpected-answer', status: 'blocked' },
    { httpStatus: 307, reason: 'unexpected-answer', status: 'blocked' },
    { httpStatus: 408, reason: 'provider-unavailable', status: 'retry' },
    { httpStatus: 409, reason: 'request-in-progress', status: 'retry' },
    { httpStatus: 413, reason: 'message-rejected', status: 'refused' },
    { httpStatus: 422, reason: 'message-rejected', status: 'refused' },
    { httpStatus: 429, reason: 'rate-limited', status: 'retry' },
    { httpStatus: 502, reason: 'provider-unavailable', status: 'retry' },
  ])(
    'falls back to the status $httpStatus without a name',
    ({ httpStatus, reason, status }) => {
      expect(classify({ httpStatus })).toEqual([status, reason]);
      expect(classify({ body: { name: 'constructor' }, httpStatus })).toEqual([
        status,
        reason,
      ]);
    },
  );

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
