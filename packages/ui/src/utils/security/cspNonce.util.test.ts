import { RouterContextProvider } from 'react-router';
import { describe, expect, it } from 'vite-plus/test';

import { getRequestCspNonce } from './cspNonce.util';
import { cspNonceContext } from './security.constants';

const requestWith = (headers?: Record<string, string>) =>
  new Request('https://example.com', { headers });

const contextWith = (nonce: string) => {
  const context = new RouterContextProvider();
  context.set(cspNonceContext, nonce);

  return context;
};

describe('getRequestCspNonce', () => {
  it('reads the standardized CSP nonce header', () => {
    const request = requestWith({ 'x-csp-nonce': 'from-header' });

    expect(getRequestCspNonce({ request })).toBe('from-header');
  });

  it('reads the header when the context holds no nonce', () => {
    expect(
      getRequestCspNonce({
        context: new RouterContextProvider(),
        request: requestWith({ 'x-csp-nonce': 'from-header' }),
      }),
    ).toBe('from-header');
  });

  it('prefers the nonce in the context over the header', () => {
    expect(
      getRequestCspNonce({
        context: contextWith('from-app'),
        request: requestWith({ 'x-csp-nonce': 'from-header' }),
      }),
    ).toBe('from-app');
  });

  it.each([
    { headers: undefined, state: 'absent' },
    { headers: { 'x-csp-nonce': '' }, state: 'empty' },
  ])('returns undefined when the header is $state', ({ headers }) => {
    expect(
      getRequestCspNonce({ request: requestWith(headers) }),
    ).toBeUndefined();
  });
});
