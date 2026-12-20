/**
 * The default lies above the number of /64 blocks in one /48, the IPv6 range a single
 * customer is commonly given. The ceiling is the most entries a `Map` holds in V8.
 */
export const DEFAULT_MAX_KEYS = 100_000;
export const MAX_KEYS_CEILING = 2 ** 24;
