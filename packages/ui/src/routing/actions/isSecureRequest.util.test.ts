import { describe, expect, it } from 'vite-plus/test';

import { isSecureRequest } from './isSecureRequest.util';

type RequestCase = {
  readonly headers: Readonly<Record<string, string>>;
  readonly url: string;
};

const requestWith = ({ headers, url }: RequestCase) =>
  new Request(url, { headers, method: 'POST' });

describe('isSecureRequest', () => {
  it.each<RequestCase>([
    { headers: {}, url: 'https://example.com/_action/persist-cookie' },
    {
      headers: { 'X-Forwarded-Proto': 'http' },
      url: 'https://example.com/_action/persist-cookie',
    },
    {
      headers: { 'X-Forwarded-Proto': 'https' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
    {
      headers: { 'X-Forwarded-Proto': 'HTTPS' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
    {
      headers: { 'X-Forwarded-Proto': 'https , http' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
  ])('is secure for $headers on $url', (requestCase) => {
    expect(isSecureRequest(requestWith(requestCase))).toBe(true);
  });

  it.each<RequestCase>([
    { headers: {}, url: 'http://localhost:5173/_action/persist-cookie' },
    {
      headers: { 'X-Forwarded-Proto': 'http' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
    {
      headers: { 'X-Forwarded-Proto': 'http, https' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
    {
      headers: { 'X-Forwarded-Proto': '' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
    {
      headers: { 'X-Forwarded-Proto': 'httpsx' },
      url: 'http://internal:3000/_action/persist-cookie',
    },
  ])('is not secure for $headers on $url', (requestCase) => {
    expect(isSecureRequest(requestWith(requestCase))).toBe(false);
  });
});
