import { describe, expect, it } from 'vite-plus/test';

import { readFirstHeaderValue } from './readFirstHeaderValue.util';

const read = (headers: Readonly<Record<string, string>>) =>
  readFirstHeaderValue({
    headers: new Headers(headers),
    name: 'X-Forwarded-Proto',
  });

describe('readFirstHeaderValue', () => {
  it('returns undefined when the header is absent', () => {
    expect(read({})).toBeUndefined();
  });

  it('returns a single value as it is', () => {
    expect(read({ 'X-Forwarded-Proto': 'https' })).toBe('https');
  });

  it('returns the first of a comma-separated list, trimmed', () => {
    expect(read({ 'X-Forwarded-Proto': 'https , http' })).toBe('https');
  });

  it('returns an empty string when the first value is empty', () => {
    expect(read({ 'X-Forwarded-Proto': ', https' })).toBe('');
  });

  it('matches the header name case-insensitively', () => {
    expect(read({ 'x-forwarded-proto': 'http' })).toBe('http');
  });
});
