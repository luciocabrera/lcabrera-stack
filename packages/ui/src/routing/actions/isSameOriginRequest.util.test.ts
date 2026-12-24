import { describe, expect, it } from 'vite-plus/test';

import { isSameOriginRequest } from './isSameOriginRequest.util';

type RequestCase = {
  readonly headers: Readonly<Record<string, string>>;
  readonly url?: string;
};

const requestWith = ({
  headers,
  url = 'https://example.com/_action/persist-cookie',
}: RequestCase) => new Request(url, { headers, method: 'POST' });

describe('isSameOriginRequest', () => {
  it.each<RequestCase>([
    { headers: {} },
    { headers: { Origin: 'https://example.com' } },
    { headers: { Origin: 'http://example.com' } },
    { headers: { 'Sec-Fetch-Site': 'same-origin' } },
    {
      headers: {
        Origin: 'https://evil.example',
        'Sec-Fetch-Site': 'same-origin',
      },
    },
    {
      headers: {
        Origin: 'https://example.com',
        'Sec-Fetch-Site': 'same-origin',
      },
      url: 'http://example.com/_action/persist-cookie',
    },
    {
      headers: { Host: 'example.com', Origin: 'https://example.com' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
    {
      headers: {
        Origin: 'https://example.com',
        'X-Forwarded-Host': 'example.com',
      },
      url: 'http://internal:3000/_action/persist-cookie',
    },
  ])('accepts $headers on $url', (requestCase) => {
    expect(isSameOriginRequest(requestWith(requestCase))).toBe(true);
  });

  it.each<RequestCase>([
    { headers: { 'Sec-Fetch-Site': 'cross-site' } },
    { headers: { 'Sec-Fetch-Site': 'same-site' } },
    { headers: { 'Sec-Fetch-Site': 'none' } },
    {
      headers: {
        Origin: 'https://example.com',
        'Sec-Fetch-Site': 'cross-site',
      },
    },
    { headers: { Origin: 'https://evil.example' } },
    { headers: { Origin: 'https://example.com:8443' } },
    { headers: { Origin: 'null' } },
    { headers: { Origin: 'null', 'X-Forwarded-Host': '' } },
    { headers: { Origin: 'file://', 'X-Forwarded-Host': '' } },
    { headers: { Origin: 'file://', 'X-Forwarded-Host': ', example.com' } },
    {
      headers: { Host: 'internal:3000', Origin: 'https://example.com' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
  ])('refuses $headers on $url', (requestCase) => {
    expect(isSameOriginRequest(requestWith(requestCase))).toBe(false);
  });
});
