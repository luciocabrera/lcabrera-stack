export type EmailConfig = {
  /** A secret: never log the config. */
  readonly apiKey: string;
  /** `address` or `Name <address>`, on a domain the provider has verified. */
  readonly from: string;
};

export type EmailFailure = {
  /** Safe to log: holds no key, address, subject, body or text of the provider. */
  readonly message: string;
  readonly reason: EmailFailureReason;
  /** `retry` passes by itself, `blocked` waits for the account or the server, `refused` never goes. */
  readonly status: 'blocked' | 'refused' | 'retry';
};

export type EmailFailureReason =
  | 'idempotency-key-malformed'
  | 'idempotency-key-reused'
  | 'key-rejected'
  | 'message-rejected'
  | 'provider-unavailable'
  | 'quota-exceeded'
  | 'rate-limited'
  | 'recipient-malformed'
  | 'reply-to-malformed'
  | 'request-in-progress'
  | 'sender-rejected'
  | 'setup-incomplete'
  | 'subject-malformed'
  | 'timed-out'
  | 'unexpected-answer'
  | 'unreachable';

export type EmailResult =
  | EmailFailure
  | {
      /** The provider's id, or `undefined` when it accepted the message and no id could be read. */
      readonly id: string | undefined;
      readonly status: 'sent';
    };

export type EmailSetup =
  | { readonly config: EmailConfig; readonly status: 'ready' }
  | {
      readonly problems: readonly EmailSetupProblem[];
      readonly status: 'incomplete';
    };

export type EmailSetupProblem = {
  readonly reason: 'malformed' | 'missing';
  readonly variable: 'EMAIL_FROM' | 'RESEND_API_KEY';
};

export type EmailTheme = {
  /** Any CSS colour without a `/`. */
  readonly backgroundColor?: string;
  /** A CSS font list, such as `Georgia, serif`. */
  readonly fontFamily?: string;
  readonly linkColor?: string;
  readonly textColor?: string;
};

export type SendEmailArgs = {
  /** Stands in for the global `fetch`, for tests. */
  readonly fetch?: typeof globalThis.fetch;
  readonly html?: string;
  /** The same for every try of one message: 1 to 256 printable ASCII characters. */
  readonly idempotencyKey: string;
  readonly replyTo?: string;
  readonly setup: EmailSetup;
  readonly subject: string;
  readonly text: string;
  /** For the whole call, the reading of the answer included; 10 seconds by default. */
  readonly timeoutMs?: number;
  /** One recipient. */
  readonly to: string;
};
