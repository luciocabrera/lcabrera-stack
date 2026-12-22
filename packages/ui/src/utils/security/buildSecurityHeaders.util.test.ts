import { describe, expect, it } from 'vite-plus/test';

import { buildSecurityHeaders } from './buildSecurityHeaders.util';

const toEntries = (headers: Headers) => Object.fromEntries(headers);

describe('buildSecurityHeaders', () => {
  it('sends the policy and the default headers', () => {
    expect(
      toEntries(buildSecurityHeaders({ policy: "default-src 'self'" })),
    ).toEqual({
      'content-security-policy': "default-src 'self'",
      'permissions-policy':
        'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'SAMEORIGIN',
    });
  });

  it('replaces a default header by its name in any case and adds new ones', () => {
    const headers = buildSecurityHeaders({
      headers: {
        'Cross-Origin-Opener-Policy': 'same-origin',
        'x-frame-options': 'DENY',
      },
      policy: "default-src 'self'",
    });

    expect(headers.get('X-Frame-Options')).toBe('DENY');
    expect(headers.get('Cross-Origin-Opener-Policy')).toBe('same-origin');
    expect(headers.get('Referrer-Policy')).toBe(
      'strict-origin-when-cross-origin',
    );
  });

  it('keeps the policy it was given over a policy in the headers', () => {
    const headers = buildSecurityHeaders({
      headers: { 'Content-Security-Policy': "default-src 'none'" },
      policy: "default-src 'self'",
    });

    expect(headers.get('Content-Security-Policy')).toBe("default-src 'self'");
  });
});
