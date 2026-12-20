/**
 * A key is text a visitor chose, so the store holds a digest of it: every key costs the
 * same memory, however long it is. UTF-16 keeps unpaired surrogates apart, which UTF-8
 * would fold into one replacement character.
 */

import { createHash } from 'node:crypto';

export const toKeyDigest = (key: string) =>
  createHash('sha256').update(key, 'utf16le').digest('base64url');
