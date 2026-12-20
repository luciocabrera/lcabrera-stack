import { describe, expect, it } from 'vite-plus/test';

import { isSessionToken } from './is-session-token.util.ts';

const TOKEN = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMN0-_';

describe('isSessionToken', () => {
  it('accepts the shape createSession hands out', () => {
    expect(isSessionToken(TOKEN)).toBe(true);
  });

  it.each([
    { name: 'undefined', token: undefined },
    { name: 'null', token: JSON.parse('null') as null },
    { name: 'an empty text', token: '' },
    { name: 'one character too few', token: TOKEN.slice(1) },
    { name: 'one character too many', token: `${TOKEN}a` },
    { name: 'a line break at the end', token: `${TOKEN}\n` },
    { name: 'a character outside base64url', token: `${TOKEN.slice(1)}+` },
    { name: 'an array that reads as a token', token: [TOKEN] },
    { name: 'an object', token: { token: TOKEN } },
  ])('refuses $name', ({ token }) => {
    expect(isSessionToken(token)).toBe(false);
  });
});
