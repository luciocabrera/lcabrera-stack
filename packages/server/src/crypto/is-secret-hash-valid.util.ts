import { scryptSync, timingSafeEqual } from 'node:crypto';

import { SCRYPT_KEY_LENGTH } from './crypto.constants.ts';
import { parseSecretHash } from './parse-secret-hash.util.ts';

type IsSecretHashValidArgs = {
  readonly secret: string;
  readonly secretHash: string;
};

export const isSecretHashValid = ({
  secret,
  secretHash,
}: IsSecretHashValidArgs) => {
  const parsed = parseSecretHash(secretHash);
  if (parsed === undefined) {
    return false;
  }

  const actual = scryptSync(secret, parsed.salt, SCRYPT_KEY_LENGTH);
  return timingSafeEqual(actual, parsed.hash);
};
