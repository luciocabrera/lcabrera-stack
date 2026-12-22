import { describe, expect, it } from 'vite-plus/test';

import { resolveLinkMatch } from './resolveLinkMatch.util';

const ORIGIN = 'https://app.example';

describe('resolveLinkMatch', () => {
  it('keeps the requested match and prefetch on this origin', () => {
    expect(
      resolveLinkMatch({
        isActive: undefined,
        origin: ORIGIN,
        prefetch: 'intent',
        to: '/docs',
      }),
    ).toStrictEqual({ isActive: undefined, prefetch: 'intent' });
    expect(
      resolveLinkMatch({
        isActive: true,
        origin: ORIGIN,
        prefetch: 'render',
        to: `${ORIGIN}/docs`,
      }),
    ).toStrictEqual({ isActive: true, prefetch: 'render' });
  });

  it('never matches a link to another origin and turns its prefetch off', () => {
    expect(
      resolveLinkMatch({
        isActive: true,
        origin: ORIGIN,
        prefetch: 'render',
        to: 'https://other.example/',
      }),
    ).toStrictEqual({ isActive: false, prefetch: 'none' });
    expect(
      resolveLinkMatch({
        isActive: undefined,
        origin: undefined,
        prefetch: 'intent',
        to: 'https://other.example/',
      }),
    ).toStrictEqual({ isActive: false, prefetch: 'none' });
  });
});
