import { describe, expect, it } from 'vite-plus/test';

import { isOtherOrigin } from './isOtherOrigin.util';

const ORIGIN = 'https://app.example';

describe('isOtherOrigin', () => {
  it('treats a path as this origin', () => {
    expect(isOtherOrigin({ origin: ORIGIN, to: '/docs' })).toBe(false);
    expect(isOtherOrigin({ origin: ORIGIN, to: '?view=a' })).toBe(false);
  });

  it('treats a path object as this origin', () => {
    expect(isOtherOrigin({ origin: ORIGIN, to: { pathname: '/docs' } })).toBe(
      false,
    );
  });

  it('tells a URL on another origin from one on this origin', () => {
    expect(
      isOtherOrigin({ origin: ORIGIN, to: 'https://other.example/' }),
    ).toBe(true);
    expect(isOtherOrigin({ origin: ORIGIN, to: `${ORIGIN}/docs` })).toBe(false);
  });

  it('resolves a protocol-relative URL against the origin', () => {
    expect(isOtherOrigin({ origin: ORIGIN, to: '//app.example/docs' })).toBe(
      false,
    );
    expect(isOtherOrigin({ origin: ORIGIN, to: '//other.example/' })).toBe(
      true,
    );
    expect(
      isOtherOrigin({ origin: ORIGIN, to: String.raw`\\other.example` }),
    ).toBe(true);
  });

  it('treats a URL with an opaque origin as another origin', () => {
    expect(
      isOtherOrigin({ origin: ORIGIN, to: 'mailto:team@app.example' }),
    ).toBe(true);
  });

  it('treats an absolute URL it cannot parse as another origin', () => {
    expect(isOtherOrigin({ origin: ORIGIN, to: 'https://' })).toBe(true);
  });

  it('treats every absolute URL as another origin when the origin is unknown', () => {
    expect(
      isOtherOrigin({ origin: undefined, to: 'https://app.example/docs' }),
    ).toBe(true);
    expect(isOtherOrigin({ origin: undefined, to: '/docs' })).toBe(false);
    expect(isOtherOrigin({ origin: undefined, to: '//other.example/' })).toBe(
      true,
    );
  });

  it('matches a scheme case-insensitively', () => {
    expect(
      isOtherOrigin({ origin: ORIGIN, to: 'HTTPS://other.example/' }),
    ).toBe(true);
  });

  it('needs the scheme at the start of the string', () => {
    expect(isOtherOrigin({ origin: ORIGIN, to: 'docs/https://x' })).toBe(false);
    expect(isOtherOrigin({ origin: undefined, to: 'docs/https://x' })).toBe(
      false,
    );
  });
});
