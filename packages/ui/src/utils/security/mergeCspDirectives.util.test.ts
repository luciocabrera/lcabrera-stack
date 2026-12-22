import { describe, expect, it } from 'vite-plus/test';

import { mergeCspDirectives } from './mergeCspDirectives.util';

const DEFAULTS_WITH_NONCE = Object.fromEntries([
  ['default-src', ["'self'"]],
  ['script-src', ["'self'", "'nonce-abc'"]],
  ['style-src', ["'self'"]],
  ['style-src-attr', ["'unsafe-inline'"]],
  ['img-src', ["'self'", 'data:']],
  ['font-src', ["'self'"]],
  ['connect-src', ["'self'"]],
  ['frame-src', ["'self'"]],
  ['frame-ancestors', ["'self'"]],
  ['form-action', ["'self'"]],
  ['base-uri', ["'none'"]],
  ['object-src', ["'none'"]],
]);

describe('mergeCspDirectives', () => {
  it('is the default policy with the nonce in script-src', () => {
    const merged = mergeCspDirectives({ nonce: 'abc' });

    expect(merged).toEqual(DEFAULTS_WITH_NONCE);
    expect(Object.keys(merged)).toEqual(Object.keys(DEFAULTS_WITH_NONCE));
  });

  it('replaces the directive it names and keeps the other defaults', () => {
    expect(
      mergeCspDirectives({
        directives: { 'img-src': ["'self'", 'https://cdn.example'] },
        nonce: 'abc',
      }),
    ).toEqual({
      ...DEFAULTS_WITH_NONCE,
      'img-src': ["'self'", 'https://cdn.example'],
    });
  });

  it('extends the directive it names and keeps the other defaults', () => {
    expect(
      mergeCspDirectives({
        extendDirectives: { 'connect-src': ['wss://live.example'] },
        nonce: 'abc',
      }),
    ).toEqual({
      ...DEFAULTS_WITH_NONCE,
      'connect-src': ["'self'", 'wss://live.example'],
    });
  });

  it('extends a replaced directive and adds a directive with no default', () => {
    expect(
      mergeCspDirectives({
        directives: { 'frame-src': ['https://video.example'] },
        extendDirectives: {
          'frame-src': ['https://maps.example'],
          'upgrade-insecure-requests': [],
        },
        nonce: 'abc',
      }),
    ).toEqual({
      ...DEFAULTS_WITH_NONCE,
      'frame-src': ['https://video.example', 'https://maps.example'],
      'upgrade-insecure-requests': [],
    });
  });

  it('keeps the nonce in a replaced script-src', () => {
    expect(
      mergeCspDirectives({
        directives: { 'script-src': ['https://scripts.example'] },
        nonce: 'abc',
      })['script-src'],
    ).toEqual(['https://scripts.example', "'nonce-abc'"]);
  });

  it.each([
    { isDevelopment: true, styleSrc: ["'self'", "'unsafe-inline'"] },
    { isDevelopment: false, styleSrc: ["'self'"] },
  ])(
    'allows inline styles only in development (isDevelopment: $isDevelopment)',
    ({ isDevelopment, styleSrc }) => {
      expect(
        mergeCspDirectives({ isDevelopment, nonce: 'abc' })['style-src'],
      ).toEqual(styleSrc);
    },
  );
});
