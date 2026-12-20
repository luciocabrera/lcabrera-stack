import { describe, expect, it } from 'vite-plus/test';

import { toTokenHash } from './to-token-hash.util.ts';

describe('toTokenHash', () => {
  it('is the SHA-256 of the text, in lowercase hex', () => {
    expect(toTokenHash('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });
});
