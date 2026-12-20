import { describe, expect, it } from 'vite-plus/test';

import { toKeyDigest } from './to-key-digest.util.ts';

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
    expect(toKeyDigest('\u{D800}')).not.toBe(toKeyDigest('\u{D801}'));
  });
});
