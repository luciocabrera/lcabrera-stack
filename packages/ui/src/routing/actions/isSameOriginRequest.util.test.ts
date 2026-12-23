import { describe, expect, it } from 'vite-plus/test';

import { isSameOriginRequest } from './isSameOriginRequest.util';

const requestWith = (headers: Readonly<Record<string, string>>) =>
  new Request('https://example.com/_action/persist-cookie', {
    headers,
    method: 'POST',
  });

describe('isSameOriginRequest', () => {
  it.each<Readonly<Record<string, string>>>([
    {},
    { Origin: 'https://example.com' },
    { 'Sec-Fetch-Site': 'same-origin' },
  ])('accepts %o', (headers) => {
    expect(isSameOriginRequest(requestWith(headers))).toBe(true);
  });

  it.each<Readonly<Record<string, string>>>([
    { 'Sec-Fetch-Site': 'cross-site' },
    { 'Sec-Fetch-Site': 'same-site' },
    { Origin: 'https://evil.example' },
    { Origin: 'null' },
    { Origin: 'https://evil.example', 'Sec-Fetch-Site': 'same-origin' },
  ])('refuses %o', (headers) => {
    expect(isSameOriginRequest(requestWith(headers))).toBe(false);
  });
});
