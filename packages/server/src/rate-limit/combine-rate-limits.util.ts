import type { RateLimitCheck, RateLimitResult } from './rate-limit.types.ts';

type CombineRateLimitsArgs = {
  readonly checks: readonly RateLimitCheck[];
};

export const combineRateLimits = async ({ checks }: CombineRateLimitsArgs) => {
  const allowed: RateLimitResult[] = [];
  const giveBack = async () => {
    await Promise.all(allowed.map((result) => result.giveBack()));
  };

  for (const { key, limiter } of checks) {
    const result = await limiter({ key });
    if (!result.isAllowed) {
      await giveBack();
      return result;
    }
    allowed.push(result);
  }

  return { giveBack, isAllowed: true, retryAfterSeconds: 0 };
};
