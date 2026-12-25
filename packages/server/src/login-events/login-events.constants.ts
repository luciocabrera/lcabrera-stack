export const LOGIN_OUTCOMES = [
  'success',
  'wrong_password',
  'unknown_email',
  'disabled',
  'rate_limited',
  'busy',
  'logout',
] as const;

export const LOGIN_EVENT_RETENTION_DAYS = 90;
