import { describe, expect, it } from 'vite-plus/test';

import { serializeCspDirectives } from './serializeCspDirectives.util';

describe('serializeCspDirectives', () => {
  it('writes each directive with its sources, in order', () => {
    expect(
      serializeCspDirectives({
        'default-src': ["'self'"],
        'img-src': ["'self'", 'data:'],
      }),
    ).toBe("default-src 'self'; img-src 'self' data:");
  });

  it('writes a directive with no sources as its name alone', () => {
    expect(
      serializeCspDirectives({
        'object-src': ["'none'"],
        'upgrade-insecure-requests': [],
      }),
    ).toBe("object-src 'none'; upgrade-insecure-requests");
  });
});
