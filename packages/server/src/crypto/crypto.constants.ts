/**
 * scrypt parameters and login check bounds for this folder. The parameters live here
 * rather than in one util because hashing and verification must agree: a key length that
 * drifts between the two silently fails every comparison.
 * Cost params are node:crypto's defaults (N=16384/r=8/p=1). scrypt is used over
 * bcrypt/argon2 to keep the dependency count at zero (ADR-017).
 * The bounds keep logins from taking every libuv thread, and refuse what cannot wait.
 */
export const SCRYPT_SALT_BYTES = 16;
export const SCRYPT_KEY_LENGTH = 64;

export const MAX_RUNNING_LOGIN_CHECKS = 2;
export const MAX_WAITING_LOGIN_CHECKS = 32;
