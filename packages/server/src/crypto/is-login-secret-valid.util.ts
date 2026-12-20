/**
 * An absent and a malformed hash run scrypt against a placeholder and then fail, so the
 * work done is the same as for a wrong secret and does not tell which accounts exist.
 */

import { scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import { createTaskQueue } from './create-task-queue.util.ts';
import {
  MAX_RUNNING_LOGIN_CHECKS,
  MAX_WAITING_LOGIN_CHECKS,
  SCRYPT_KEY_LENGTH,
  SCRYPT_SALT_BYTES,
} from './crypto.constants.ts';
import { parseSecretHash } from './parse-secret-hash.util.ts';

const deriveKey = promisify<string, Buffer, number, Buffer>(scrypt);

const runLoginCheck = createTaskQueue({
  maxRunning: MAX_RUNNING_LOGIN_CHECKS,
  maxWaiting: MAX_WAITING_LOGIN_CHECKS,
});

type IsLoginSecretValidArgs = {
  readonly secret: string;
  /** The stored hash, or nothing when no such account exists. */
  readonly secretHash: null | string | undefined;
};

export const isLoginSecretValid = ({
  secret,
  secretHash,
}: IsLoginSecretValidArgs) =>
  runLoginCheck(async () => {
    const parsed = parseSecretHash(secretHash);
    const { hash, salt } = parsed ?? {
      hash: Buffer.alloc(SCRYPT_KEY_LENGTH),
      salt: Buffer.alloc(SCRYPT_SALT_BYTES),
    };
    const actual = await deriveKey(secret, salt, SCRYPT_KEY_LENGTH);
    const isMatch = timingSafeEqual(actual, hash);
    return isMatch && parsed !== undefined;
  });
