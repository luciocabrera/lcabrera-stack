/**
 * A cookie can decode to any value, not only to text, so the type is checked as well.
 */

const SESSION_TOKEN_PATTERN = /^[\w-]{43}$/;

export const isSessionToken = (token: unknown): token is string =>
  typeof token === 'string' && SESSION_TOKEN_PATTERN.test(token);
