import { SCRYPT_KEY_LENGTH, SCRYPT_SALT_BYTES } from './crypto.constants.ts';

const SALT_HEX_LENGTH = SCRYPT_SALT_BYTES * 2;
const HASH_HEX_LENGTH = SCRYPT_KEY_LENGTH * 2;

export const parseSecretHash = (secretHash: null | string | undefined) => {
  const [saltHex, hashHex] = secretHash?.split(':', 2) ?? [];
  if (
    saltHex === undefined ||
    hashHex === undefined ||
    saltHex.length !== SALT_HEX_LENGTH ||
    hashHex.length !== HASH_HEX_LENGTH ||
    !/^[0-9a-f]+$/.test(saltHex) ||
    !/^[0-9a-f]+$/.test(hashHex)
  ) {
    return;
  }

  return {
    hash: Buffer.from(hashHex, 'hex'),
    salt: Buffer.from(saltHex, 'hex'),
  };
};
