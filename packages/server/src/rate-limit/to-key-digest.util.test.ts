import { describe, expect, it } from 'vite-plus/test';

import { toKeyDigest } from './to-key-digest.util.ts';

const FIRST_HIGH_SURROGATE = '\u{D800}';
const SECOND_HIGH_SURROGATE = '\u{D801}';

describe('toKeyDigest', () => {
  it('has one length for every key and does not contain the key', () => {
    const digests = ['', '__proto__', 'a'.repeat(1_000_000)].map((key) =>
      toKeyDigest(key),
    );

    expect(new Set(digests).size).toBe(3);
    expect(digests.every((digest) => /^[\w-]{43}$/.test(digest))).toBe(true);
    expect(digests.some((digest) => digest.includes('__proto__'))).toBe(false);
  });

  it('answers the same for the same key', () => {
    expect(toKeyDigest('key')).toBe(toKeyDigest('key'));
  });

  it('keeps two unpaired surrogates apart', () => {
    expect(toKeyDigest(FIRST_HIGH_SURROGATE)).not.toBe(
      toKeyDigest(SECOND_HIGH_SURROGATE),
    );
  });
});
