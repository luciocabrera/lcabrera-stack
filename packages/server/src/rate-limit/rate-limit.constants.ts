/**
 * The default lies above the number of /64 blocks in one /48, the IPv6 range a single
 * customer is commonly given. The ceiling stays well below the entries a V8 `Map` can
 * hold while keys are being replaced, past which every call would fail for good.
 */
export const DEFAULT_MAX_KEYS = 100_000;
export const MAX_KEYS_CEILING = 1_000_000;
