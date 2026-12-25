/**
 * Limits for a suite that asks several at once. Each allows one attempt per window on a
 * clock that stands still, and reading whether one is free gives the probe back, so a
 * read leaves every count as it found it.
 */

import type { RateLimitCheck } from '../rate-limit/rate-limit.types.ts';

import { createRateLimiter } from '../rate-limit/create-rate-limiter.util.ts';

type CreateOneAttemptLimitsArgs = {
  readonly windowsMs: readonly number[];
};

export const createOneAttemptLimits = ({
  windowsMs,
}: CreateOneAttemptLimitsArgs) =>
  windowsMs.map((windowMs, index) => ({
    key: `limit-${String(index)}`,
    limiter: createRateLimiter({ limit: 1, now: () => 0, windowMs }),
  }));

export const readFreeLimits = (checks: readonly RateLimitCheck[]) =>
  Promise.all(
    checks.map(async ({ key, limiter }) => {
      const result = await limiter({ key });
      await result.giveBack();

      return result.isAllowed;
    }),
  );
