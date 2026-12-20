/**
 * A plain SHA-256 is enough here, unlike for a password: the token is 256 random bits,
 * so it cannot be guessed, and an unsalted hash is what a primary key can look up.
 */

import { createHash } from 'node:crypto';

export const toTokenHash = (token: string) =>
  createHash('sha256').update(token).digest('hex');
