import type { EmailFailure, EmailFailureReason } from './email.types.ts';

export const RESEND_ENDPOINT = 'https://api.resend.com/emails';

export const DEFAULT_TIMEOUT_MS = 10_000;

export const MAX_TIMEOUT_MS = 2_147_483_647;

export const LINE_BREAK = /\r\n|[\n\v\f\r\u{85}\u{2028}\u{2029}]/u;

export const DEFAULT_EMAIL_THEME = {
  backgroundColor: '#ffffff',
  fontFamily: 'Arial, Helvetica, sans-serif',
  linkColor: '#0b57d0',
  textColor: '#222222',
} as const;

type FailureKind = {
  readonly status: EmailFailure['status'];
  readonly text: string;
};

export const EMAIL_FAILURES: Readonly<Record<EmailFailureReason, FailureKind>> =
  {
    'idempotency-key-malformed': {
      status: 'refused',
      text: 'The idempotency key is not 1 to 256 printable ASCII characters without a space at either end.',
    },
    'idempotency-key-reused': {
      status: 'refused',
      text: 'The idempotency key was used before for a different message.',
    },
    'key-rejected': {
      status: 'blocked',
      text: 'The provider does not accept the API key.',
    },
    'message-rejected': {
      status: 'refused',
      text: 'The provider does not accept this message.',
    },
    'provider-unavailable': {
      status: 'retry',
      text: 'The provider failed to handle the request.',
    },
    'quota-exceeded': {
      status: 'blocked',
      text: 'The sending quota of the account is used up.',
    },
    'rate-limited': {
      status: 'retry',
      text: 'Too many requests in a short time.',
    },
    'recipient-malformed': {
      status: 'refused',
      text: 'The recipient is not one email address.',
    },
    'reply-to-malformed': {
      status: 'refused',
      text: 'The reply address is not one email address.',
    },
    'request-in-progress': {
      status: 'retry',
      text: 'Another request with this idempotency key is in progress.',
    },
    'sender-rejected': {
      status: 'blocked',
      text: 'The provider does not accept the sender.',
    },
    'setup-incomplete': {
      status: 'blocked',
      text: 'Email is not set up.',
    },
    'subject-malformed': {
      status: 'refused',
      text: 'The subject holds a line break.',
    },
    'timed-out': {
      status: 'retry',
      text: 'The provider did not answer in time.',
    },
    'unexpected-answer': {
      status: 'blocked',
      text: 'The provider gave an answer that is not known here.',
    },
    unreachable: {
      status: 'retry',
      text: 'The provider could not be reached.',
    },
  };

export const REASONS_BY_ERROR_NAME: ReadonlyMap<string, EmailFailureReason> =
  new Map<string, EmailFailureReason>([
    ['application_error', 'provider-unavailable'],
    ['concurrent_idempotent_requests', 'request-in-progress'],
    ['daily_quota_exceeded', 'quota-exceeded'],
    ['dns_lookup_failed', 'provider-unavailable'],
    ['internal_server_error', 'provider-unavailable'],
    ['invalid_access', 'key-rejected'],
    ['invalid_api_key', 'key-rejected'],
    ['invalid_from_address', 'sender-rejected'],
    ['invalid_idempotency_key', 'idempotency-key-malformed'],
    ['invalid_idempotent_request', 'idempotency-key-reused'],
    ['invalid_parameter', 'message-rejected'],
    ['invalid_permission', 'key-rejected'],
    ['missing_api_key', 'key-rejected'],
    ['missing_required_field', 'message-rejected'],
    ['monthly_quota_exceeded', 'quota-exceeded'],
    ['rate_limit_exceeded', 'rate-limited'],
    ['restricted_api_key', 'key-rejected'],
    ['service_unavailable', 'provider-unavailable'],
    ['suspended_api_key', 'key-rejected'],
  ]);

export const REASONS_BY_STATUS: ReadonlyMap<number, EmailFailureReason> =
  new Map<number, EmailFailureReason>([
    [400, 'message-rejected'],
    [401, 'key-rejected'],
    [408, 'provider-unavailable'],
    [409, 'request-in-progress'],
    [413, 'message-rejected'],
    [422, 'message-rejected'],
    [429, 'rate-limited'],
  ]);
