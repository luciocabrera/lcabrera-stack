import { describe, expect, it } from 'vite-plus/test';

import { withSecurityHeaders } from './withSecurityHeaders.util';

const securityHeaders = new Headers({
  'Content-Security-Policy': "default-src 'self'",
  'X-Frame-Options': 'SAMEORIGIN',
});

describe('withSecurityHeaders', () => {
  it('adds each security header the response lacks', () => {
    const merged = withSecurityHeaders({
      headers: new Headers({ 'Content-Type': 'application/json' }),
      securityHeaders,
    });

    expect(Object.fromEntries(merged)).toEqual({
      'content-security-policy': "default-src 'self'",
      'content-type': 'application/json',
      'x-frame-options': 'SAMEORIGIN',
    });
  });

  it('keeps a security header the response already has', () => {
    const merged = withSecurityHeaders({
      headers: new Headers({ 'x-frame-options': 'DENY' }),
      securityHeaders,
    });

    expect(merged.get('X-Frame-Options')).toBe('DENY');
    expect(merged.get('Content-Security-Policy')).toBe("default-src 'self'");
  });

  it('sends no-store on an HTML response, over its own Cache-Control', () => {
    const merged = withSecurityHeaders({
      headers: new Headers({
        'Cache-Control': 'public, max-age=60',
        'Content-Type': 'text/html; charset=utf-8',
      }),
      securityHeaders,
    });

    expect(merged.get('Cache-Control')).toBe('no-store');
  });

  it.each([
    { cacheControl: 'public, max-age=3600', contentType: 'image/png' },
    { cacheControl: null, contentType: 'application/json' },
    { cacheControl: null, contentType: null },
  ])(
    'keeps the Cache-Control of a $contentType response',
    ({ cacheControl, contentType }) => {
      const headers = new Headers();
      if (contentType !== null) headers.set('Content-Type', contentType);
      if (cacheControl !== null) headers.set('Cache-Control', cacheControl);

      const merged = withSecurityHeaders({ headers, securityHeaders });

      expect(merged.get('Cache-Control')).toBe(cacheControl);
    },
  );

  it('keeps every cookie and leaves the response headers alone', () => {
    const headers = new Headers([
      ['Content-Type', 'text/html'],
      ['Set-Cookie', 'a=1'],
      ['Set-Cookie', 'b=2'],
    ]);

    const merged = withSecurityHeaders({ headers, securityHeaders });

    expect(merged.getSetCookie()).toEqual(['a=1', 'b=2']);
    expect(headers.has('Cache-Control')).toBe(false);
    expect(headers.has('Content-Security-Policy')).toBe(false);
  });
});
