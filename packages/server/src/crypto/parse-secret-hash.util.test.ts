import { describe, expect, it } from 'vite-plus/test';

import { hashSecret } from './hash-secret.util.ts';
import { parseSecretHash } from './parse-secret-hash.util.ts';

const SALT = '0f'.repeat(16);
const HASH = 'a1'.repeat(64);

describe('parseSecretHash', () => {
  it('splits a stored hash into its salt and hash bytes', () => {
    const parsed = parseSecretHash(`${SALT}:${HASH}`);

    expect(parsed?.salt.toString('hex')).toBe(SALT);
    expect(parsed?.hash.toString('hex')).toBe(HASH);
  });

  it('reads what hashSecret writes', () => {
    expect(parseSecretHash(hashSecret({ secret: 'secret' }))).toBeDefined();
  });

  it.each([
    { case: 'empty', secretHash: '' },
    { case: 'no separator', secretHash: SALT + HASH },
    { case: 'a short salt', secretHash: `${SALT.slice(2)}:${HASH}` },
    { case: 'a long salt', secretHash: `${SALT}0f:${HASH}` },
    { case: 'a short hash', secretHash: `${SALT}:${HASH.slice(2)}` },
    { case: 'a long hash', secretHash: `${SALT}:${HASH}a1` },
    {
      case: 'a salt ending in other text',
      secretHash: `${SALT.slice(1)}z:${HASH}`,
    },
    {
      case: 'a salt starting with other text',
      secretHash: `z${SALT.slice(1)}:${HASH}`,
    },
    {
      case: 'a hash ending in other text',
      secretHash: `${SALT}:${HASH.slice(1)}z`,
    },
    {
      case: 'a hash starting with other text',
      secretHash: `${SALT}:z${HASH.slice(1)}`,
    },
  ])('answers undefined for $case', ({ secretHash }) => {
    expect(parseSecretHash(secretHash)).toBeUndefined();
  });
});
